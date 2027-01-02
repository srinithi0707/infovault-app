import {
  AdminAuditRecord,
  AdminCategoryProfileRecord,
  AdminContributorRecord,
  AdminDistrictRecord,
  AdminGovAppRecord,
  AdminMembershipRecord,
  AdminShopRecord,
  AdminTrainRecord,
  AdminUser,
  AnalyticsPeriod,
  AppErrorLog,
  CustomerRecord,
  CustomerStatus,
  DashboardOverviewData,
  PaymentRecord,
  SupportMessageRecord,
  SupportStatus,
  SystemAlertItem,
  SystemMonitoringOverview,
  TrafficMaintenanceData,
} from '../types/admin';

const TOKEN_STORAGE_KEY = 'storemate_admin_token';

export function getStoredAdminToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredAdminToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredAdminToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return body as T;
}

export const adminApi = {
  login(username: string, password: string) {
    return request<{ token: string; admin: AdminUser }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  me() {
    return request<{ admin: AdminUser }>('/api/admin/me');
  },

  getOverview(period: AnalyticsPeriod) {
    return request<DashboardOverviewData>(
      `/api/admin/overview?period=${encodeURIComponent(period)}`
    );
  },

  getUsers(params: { search?: string; status?: string; page?: number; pageSize?: number }) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
    return request<{
      users: {
        id: string;
        fullName: string;
        username: string;
        phoneNumber: string;
        preferredLanguage: string;
        accountStatus: string;
        createdAt: string;
        _count: { businessProfiles: number; portfolioProfiles: number; emergencyServices: number };
      }[];
      total: number;
      page: number;
      pageSize: number;
    }>(`/api/admin/users?${qs.toString()}`);
  },

  updateUserStatus(id: string, accountStatus: 'ACTIVE' | 'SUSPENDED') {
    return request<{ user: { id: string; accountStatus: string } }>(`/api/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ accountStatus }),
    });
  },

  getBusinessProfiles(params: { search?: string; page?: number; pageSize?: number }) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
    return request<{
      profiles: {
        id: string;
        businessName: string;
        businessCategory: string;
        category: string;
        district: string;
        contactNumber: string;
        publicationStatus: string;
        createdAt: string;
        user?: { fullName: string; username: string };
      }[];
      total: number;
    }>(`/api/admin/business-profiles?${qs.toString()}`);
  },

  getCareerHub() {
    return request<{
      portfolios: {
        id: string;
        portfolioType: string;
        fullName: string;
        profession: string;
        district: string;
        publicationStatus: string;
        createdAt: string;
      }[];
      posters: {
        id: string;
        title: string;
        district: string;
        createdAt: string;
        user?: { fullName: string; username: string };
      }[];
    }>('/api/admin/career-hub');
  },

  getMemberships() {
    return request<{
      plans: { id: string; name: string; tier: string; pricePaise: number; durationDays: number }[];
      subscriptions: {
        id: string;
        status: string;
        startsAt: string;
        expiresAt: string;
        plan?: { name: string; tier: string; pricePaise: number };
        user?: { email?: string; phone?: string; profile?: { fullName: string } };
      }[];
    }>('/api/admin/memberships');
  },

  getNotifications() {
    return request<{
      history: {
        id: string;
        activityType: string;
        activityDescription: string;
        createdAt: string;
        user?: { fullName: string; username: string };
      }[];
      logs: {
        id: string;
        action: string;
        entityType: string;
        details?: string | null;
        createdAt: string;
        admin?: { username: string };
      }[];
    }>('/api/admin/notifications');
  },

  changePassword(currentPassword: string, newPassword: string) {
    return request<{ ok: boolean }>('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  getPayments(params: { search?: string; status?: string; date?: string }) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    if (params.date) qs.set('date', params.date);
    return request<{ payments: PaymentRecord[]; totalCollectedInr: number }>(
      `/api/admin/payments?${qs.toString()}`
    );
  },

  getCustomers(params: {
    search?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.status && params.status !== 'All') qs.set('status', params.status);
    if (params.page) qs.set('page', String(params.page));
    if (params.pageSize) qs.set('pageSize', String(params.pageSize));
    return request<{
      customers: CustomerRecord[];
      total: number;
      page: number;
      pageSize: number;
    }>(`/api/admin/customers?${qs.toString()}`);
  },

  updateCustomer(
    id: string,
    payload: {
      fullName: string;
      email: string;
      phone: string;
      district: string;
      status: CustomerStatus;
    }
  ) {
    return request<{ customer: CustomerRecord }>(`/api/admin/customers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteCustomer(id: string) {
    return request<{ deleted: boolean }>(`/api/admin/customers/${id}`, {
      method: 'DELETE',
    });
  },

  getSupportMessages(status?: string) {
    const qs = new URLSearchParams();
    if (status && status !== 'All') qs.set('status', status);
    return request<{ messages: SupportMessageRecord[] }>(
      `/api/admin/support?${qs.toString()}`
    );
  },

  updateSupportMessage(
    id: string,
    payload: { status?: SupportStatus; adminReply?: string }
  ) {
    return request<{ message: SupportMessageRecord }>(
      `/api/admin/support/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
  },

  getMonitoringOverview() {
    return request<SystemMonitoringOverview>('/api/admin/monitoring');
  },

  getMonitoringErrors(params: { search?: string; severity?: string }) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.severity && params.severity !== 'All') {
      qs.set('severity', params.severity);
    }
    return request<{ errors: AppErrorLog[] }>(
      `/api/admin/monitoring/errors?${qs.toString()}`
    );
  },

  getMonitoringAlerts() {
    return request<{ alerts: SystemAlertItem[]; unreadCount: number }>(
      '/api/admin/monitoring/alerts'
    );
  },

  updateMonitoringAlert(
    id: string,
    payload: { isRead?: boolean; isResolved?: boolean }
  ) {
    return request<{ updated: boolean }>(`/api/admin/monitoring/alerts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getTrafficMaintenance() {
    return request<TrafficMaintenanceData>('/api/admin/traffic-maintenance');
  },

  activateMaintenance(reason: string, durationMinutes: number) {
    return request<{ enabled: boolean; endsAt: string }>(
      '/api/admin/maintenance/activate',
      {
        method: 'POST',
        body: JSON.stringify({ reason, durationMinutes }),
      }
    );
  },

  deactivateMaintenance(reason?: string) {
    return request<{ enabled: boolean }>(
      '/api/admin/maintenance/deactivate',
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }
    );
  },

  toggleCapacityChecklist(key: string, completed: boolean) {
    return request<{ updated: boolean }>(
      `/api/admin/maintenance/checklist/${key}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      }
    );
  },

  getAdminShops(params?: { search?: string; status?: string; eliteOnly?: boolean }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set('search', params.search);
    if (params?.status && params.status !== 'All') qs.set('status', params.status);
    if (params?.eliteOnly) qs.set('eliteOnly', 'true');
    return request<{ shops: AdminShopRecord[] }>(
      `/api/admin/shops?${qs.toString()}`
    );
  },

  getAdminShopDetail(shopId: string) {
    return request<{ shop: AdminShopRecord }>(
      `/api/admin/shops/${encodeURIComponent(shopId)}`
    );
  },

  updateAdminShopStatus(
    shopId: string,
    status: 'Active' | 'Pending' | 'Rejected' | 'Suspended'
  ) {
    return request<{ id: string; status: string }>(
      `/api/admin/shops/${encodeURIComponent(shopId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
  },

  getAdminMemberships() {
    return request<{ memberships: AdminMembershipRecord[] }>(
      '/api/admin/memberships'
    );
  },

  updateAdminMembership(
    membershipId: string,
    payload: { price?: number; maxMediaUploads?: number | null; name?: string }
  ) {
    return request<{ updated: boolean }>(
      `/api/admin/memberships/${encodeURIComponent(membershipId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
  },

  getCategoryProfiles(params: {
    category?: string;
    status?: string;
    district?: string;
    search?: string;
    page?: number;
  }) {
    const qs = new URLSearchParams();
    if (params.category) qs.set('category', params.category);
    if (params.status) qs.set('status', params.status);
    if (params.district) qs.set('district', params.district);
    if (params.search) qs.set('search', params.search);
    if (params.page) qs.set('page', String(params.page));
    return request<{
      profiles: AdminCategoryProfileRecord[];
      total: number;
      page: number;
      pageSize: number;
    }>(`/api/admin/category-profiles?${qs.toString()}`);
  },

  updateCategoryProfileApproval(
    id: string,
    status: 'APPROVED' | 'REJECTED' | 'SUSPENDED' | 'PENDING_APPROVAL',
    notes?: string
  ) {
    return request<{ id: string; approvalStatus: string }>(
      `/api/admin/category-profiles/${encodeURIComponent(id)}/approval`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, notes }),
      }
    );
  },

  getAdminGovApplications() {
    return request<{ applications: AdminGovAppRecord[] }>(
      '/api/admin/government/applications'
    );
  },

  updateGovAppApproval(
    id: string,
    status: 'APPROVED' | 'REJECTED' | 'PENDING_APPROVAL',
    notes?: string
  ) {
    return request<{ id: string; approvalStatus: string }>(
      `/api/admin/government/applications/${encodeURIComponent(id)}/approval`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, notes }),
      }
    );
  },

  getAdminTrains() {
    return request<{ trains: AdminTrainRecord[] }>('/api/admin/trains');
  },

  updateTrainApproval(
    id: string,
    approvalStatus: 'APPROVED' | 'REJECTED' | 'PENDING_APPROVAL',
    verificationStatus: 'VERIFIED' | 'PENDING_VERIFICATION' | 'UNVERIFIED'
  ) {
    return request<{ id: string; approvalStatus: string }>(
      `/api/admin/trains/${encodeURIComponent(id)}/approval`,
      {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus, verificationStatus }),
      }
    );
  },

  getAdminDistricts() {
    return request<{ districts: AdminDistrictRecord[] }>('/api/admin/districts');
  },

  toggleAdminDistrict(id: string, isActive: boolean) {
    return request<{ updated: boolean }>(
      `/api/admin/districts/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }
    );
  },

  getAdminContributors() {
    return request<{ contributors: AdminContributorRecord[] }>(
      '/api/admin/contributors'
    );
  },

  saveAdminContributor(payload: {
    userId: string;
    fullName: string;
    email: string;
    role: string;
    assignedCategories: string[];
    assignedDistricts: string[];
  }) {
    return request<{ saved: boolean }>('/api/admin/contributors', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteAdminContributor(id: string) {
    return request<{ deleted: boolean }>(
      `/api/admin/contributors/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  getPendingApprovalsAndAudit() {
    return request<{
      pendingProfiles: AdminCategoryProfileRecord[];
      pendingGovApps: AdminGovAppRecord[];
      pendingTrains: AdminTrainRecord[];
      history: AdminAuditRecord[];
    }>('/api/admin/approvals/pending');
  },

  getAdminTransportUpdates() {
    return request<{
      updates: {
        id: string;
        authorName: string;
        transportType: string;
        serviceNameOrNumber: string;
        startingLocation: string;
        destination: string;
        title: string;
        status: string;
        reportCount: number;
        expiresAt: string;
      }[];
    }>('/api/admin/transport-updates');
  },

  updateAdminTransportUpdateStatus(
    id: string,
    status: 'APPROVED' | 'REJECTED'
  ) {
    return request<{ id: string; status: string }>(
      `/api/admin/transport-updates/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
  },

  purgeExpiredTransportUpdates() {
    return request<{ deletedCount: number }>(
      '/api/admin/transport-updates/expired',
      { method: 'DELETE' }
    );
  },

  getDirectorySubcategories() {
    return request<{
      subcategories: {
        id: string;
        mainCategoryId: string;
        groupTitle: string;
        name: string;
        icon: string;
        isActive: number;
      }[];
    }>('/api/directory/subcategories');
  },

  createDirectorySubcategory(payload: {
    mainCategoryId: string;
    groupTitle: string;
    name: string;
    icon?: string;
  }) {
    return request<{ id: string; name: string }>(
      '/api/admin/directory/subcategories',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  deleteDirectorySubcategory(id: string) {
    return request<{ deleted: boolean }>(
      `/api/admin/directory/subcategories/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  getTouristPlaces(district?: string) {
    const qs = district ? `?district=${encodeURIComponent(district)}` : '';
    return request<{
      places: {
        id: string;
        name: string;
        district: string;
        imageUrl: string;
        shortDescription: string;
        address: string;
        latitude: number;
        longitude: number;
        timings?: string | null;
        entryFee?: string | null;
        nearbyAttractions: string[];
      }[];
    }>(`/api/tourist-places${qs}`);
  },

  createTouristPlace(payload: {
    name: string;
    district: string;
    imageUrl?: string;
    shortDescription?: string;
    address: string;
    latitude?: number;
    longitude?: number;
    timings?: string;
    entryFee?: string;
    nearbyAttractions?: string[];
  }) {
    return request<{ id: string }>('/api/admin/tourist-places', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteTouristPlace(id: string) {
    return request<{ deleted: boolean }>(
      `/api/admin/tourist-places/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  getAdminClubs(params?: { clubType?: string; town?: string; search?: string; status?: string }) {
    const qs = new URLSearchParams();
    if (params?.clubType) qs.set('clubType', params.clubType);
    if (params?.town) qs.set('town', params.town);
    if (params?.search) qs.set('search', params.search);
    if (params?.status) qs.set('status', params.status);
    const query = qs.toString();
    return request<{
      clubs: {
        id: string;
        clubName: string;
        requestedClubType: string;
        clubTypeId: string | null;
        clubTypeName: string;
        district: string;
        town?: string;
        city: string;
        contactPerson: string;
        phone: string;
        email: string;
        description?: string;
        registrationStatus: string;
        paymentStatus: string;
        amountInr: number;
        isActive: boolean;
        createdAt: string;
        leadership?: Record<string, string>;
        typeSpecificInformation?: Record<string, string>;
        meetingInformation?: Record<string, string>;
        achievements?: { id?: string; title: string; description?: string; dateOrYear?: string }[];
        activitiesList?: { id?: string; name: string; category?: string; date?: string; status?: string }[];
      }[];
    }>(`/api/admin/clubs${query ? `?${query}` : ''}`);
  },

  updateAdminClub(id: string, payload: Record<string, unknown>) {
    return request<{ club: Record<string, unknown> }>(
      `/api/admin/clubs/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    );
  },

  toggleAdminClubActive(id: string, isActive: boolean) {
    return request<{ club: Record<string, unknown> }>(
      `/api/admin/clubs/${encodeURIComponent(id)}/toggle-active`,
      { method: 'POST', body: JSON.stringify({ isActive }) }
    );
  },

  approveAdminClub(id: string, payload: { clubTypeName?: string; icon?: string; notes?: string }) {
    return request<{ club: Record<string, unknown> }>(
      `/api/admin/clubs/${encodeURIComponent(id)}/approve`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
  },

  rejectOrSuspendAdminClub(id: string, action: 'reject' | 'suspend', notes?: string) {
    return request<{ id: string; registrationStatus: string }>(
      `/api/admin/clubs/${encodeURIComponent(id)}/${action}`,
      { method: 'POST', body: JSON.stringify({ notes }) }
    );
  },

  deleteAdminClub(id: string) {
    return request<{ deleted: boolean }>(
      `/api/admin/clubs/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  getAdminClubTypes() {
    return request<{
      clubTypes: {
        id: string;
        name: string;
        normalizedName: string;
        icon: string;
        groupLabel?: string;
        approvalStatus: string;
        isVisible: number;
        isActive: number;
        activeClubCount: number;
        totalClubCount: number;
        dynamicFields?: {
          key: string;
          label: string;
          placeholder?: string;
          multiline?: boolean;
          section: 'typeSpecific' | 'leadership' | 'meeting' | 'activities';
        }[];
      }[];
    }>('/api/admin/club-types');
  },

  updateAdminClubType(
    id: string,
    payload: {
      name?: string;
      icon?: string;
      isVisible?: boolean | number;
      isActive?: boolean | number;
      approvalStatus?: string;
      dynamicFields?: {
        key: string;
        label: string;
        placeholder?: string;
        multiline?: boolean;
        section: 'typeSpecific' | 'leadership' | 'meeting' | 'activities';
      }[];
    }
  ) {
    return request<{ clubType: Record<string, unknown> }>(
      `/api/admin/club-types/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    );
  },

  mergeAdminClubTypes(sourceId: string, targetId: string) {
    return request<{ merged: boolean }>(
      '/api/admin/club-types/merge',
      { method: 'POST', body: JSON.stringify({ sourceId, targetId }) }
    );
  },

  getAdminEducation() {
    return request<{
      institutions: {
        id: string;
        institutionType: string;
        institutionSubcategory: string;
        institutionName: string;
        town: string;
        description: string;
        approvalStatus: string;
        isActive: boolean;
        contactInformation: Record<string, string>;
        achievements: { id?: string; title: string; dateOrYear?: string }[];
      }[];
    }>('/api/admin/education');
  },

  approveAdminEducation(id: string) {
    return request<{ institution: Record<string, unknown> }>(
      `/api/admin/education/${encodeURIComponent(id)}/approve`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  rejectAdminEducation(id: string) {
    return request<{ institution: Record<string, unknown> }>(
      `/api/admin/education/${encodeURIComponent(id)}/reject`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  toggleAdminEducationActive(id: string, isActive: boolean) {
    return request<{ institution: Record<string, unknown> }>(
      `/api/admin/education/${encodeURIComponent(id)}/toggle-active`,
      { method: 'POST', body: JSON.stringify({ isActive }) }
    );
  },

  getAdminAccommodations() {
    return request<{
      properties: {
        id: string;
        accommodationCategory: string;
        accommodationSubcategory: string;
        propertyName: string;
        town: string;
        description: string;
        approvalStatus: string;
        isActive: boolean;
        roomTypes: { id: string; roomName: string; pricePerNight: number; availableRooms: number; availabilityStatus: string }[];
        contactInformation: Record<string, string>;
      }[];
    }>('/api/admin/accommodations');
  },

  approveAdminAccommodation(id: string) {
    return request<{ property: Record<string, unknown> }>(
      `/api/admin/accommodations/${encodeURIComponent(id)}/approve`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  rejectAdminAccommodation(id: string) {
    return request<{ property: Record<string, unknown> }>(
      `/api/admin/accommodations/${encodeURIComponent(id)}/reject`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  toggleAdminAccommodationActive(id: string, isActive: boolean) {
    return request<{ property: Record<string, unknown> }>(
      `/api/admin/accommodations/${encodeURIComponent(id)}/toggle-active`,
      { method: 'POST', body: JSON.stringify({ isActive }) }
    );
  },

  getAdminAccommodationBookings() {
    return request<{
      bookings: {
        id: string;
        propertyId: string;
        propertyName?: string;
        roomTypeName: string;
        guestInformation: { guestName: string; mobileNumber: string };
        checkInDate: string;
        checkOutDate: string;
        roomCount: number;
        estimatedTotalInr: number;
        bookingStatus: string;
      }[];
    }>('/api/admin/accommodation-bookings');
  },

  getAdminEvents() {
    return request<{
      providers: {
        id: string;
        eventCategory: string;
        eventSubcategory: string;
        providerName: string;
        town: string;
        description: string;
        approvalStatus: string;
        isActive: boolean;
      }[];
    }>('/api/admin/events');
  },

  approveAdminEvent(id: string) {
    return request<{ provider: Record<string, unknown> }>(
      `/api/admin/events/${encodeURIComponent(id)}/approve`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  rejectAdminEvent(id: string) {
    return request<{ provider: Record<string, unknown> }>(
      `/api/admin/events/${encodeURIComponent(id)}/reject`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  toggleAdminEventActive(id: string, isActive: boolean) {
    return request<{ provider: Record<string, unknown> }>(
      `/api/admin/events/${encodeURIComponent(id)}/toggle-active`,
      { method: 'POST', body: JSON.stringify({ isActive }) }
    );
  },

  getAdminEventBookings() {
    return request<{
      bookings: {
        id: string;
        providerName?: string;
        customerInformation: Record<string, string>;
        eventDate: string;
        bookingStatus: string;
      }[];
    }>('/api/admin/event-bookings');
  },

  getAdminRealEstateBusinesses(mainSection?: string) {
    const q = mainSection ? `?mainSection=${encodeURIComponent(mainSection)}` : '';
    return request<{
      businesses: {
        id: string;
        mainSection: string;
        category: string;
        subcategory: string;
        companyName: string;
        town: string;
        description: string;
        approvalStatus: string;
        isActive: boolean;
      }[];
    }>(`/api/admin/real-estate${q}`);
  },

  getAdminPropertyListings() {
    return request<{
      properties: {
        id: string;
        companyName?: string;
        propertyTitle: string;
        propertyType: string;
        listingCategory: string;
        priceInr: number;
        town: string;
      }[];
    }>('/api/admin/real-estate/properties');
  },

  getAdminREEnquiries() {
    return request<{
      enquiries: {
        id: string;
        companyName?: string;
        enquiryKind: string;
        customerInformation: Record<string, string>;
        enquiryStatus: string;
      }[];
    }>('/api/admin/real-estate/enquiries');
  },

  approveAdminREBusiness(id: string) {
    return request<{ business: Record<string, unknown> }>(
      `/api/admin/real-estate/${encodeURIComponent(id)}/approve`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  rejectAdminREBusiness(id: string) {
    return request<{ business: Record<string, unknown> }>(
      `/api/admin/real-estate/${encodeURIComponent(id)}/reject`,
      { method: 'POST', body: JSON.stringify({}) }
    );
  },

  toggleAdminREBusinessActive(id: string, isActive: boolean) {
    return request<{ business: Record<string, unknown> }>(
      `/api/admin/real-estate/${encodeURIComponent(id)}/toggle-active`,
      { method: 'POST', body: JSON.stringify({ isActive }) }
    );
  },

  getAdminMembershipSystemOverview() {
    return request<{
      stats: {
        totalRevenue: number;
        basicCount: number;
        premiumCount: number;
        governmentCount: number;
        shopServiceCount: number;
        careerHubCount: number;
        activeSubscriptions: number;
        expiredSubscriptions: number;
        totalPostsAndProjects: number;
      };
      plans: {
        id: string;
        module: string;
        tier: string;
        name: string;
        priceInr: number;
        upgradePriceInr: number | null;
        maxPosts: number | null;
        validityDays: number;
        isActive: number;
      }[];
      subscriptions: {
        id: string;
        userId: string;
        module: string;
        planId: string;
        tier: string;
        status: string;
        amountPaidInr: number;
        expiresAt: string | null;
      }[];
      payments: {
        id: string;
        userId: string;
        membershipType: string;
        planType: string;
        amountInr: number;
        paymentDate: string;
        paymentStatus: string;
        razorpayPaymentId: string | null;
      }[];
      ePages: {
        id: string;
        slug: string;
        title: string;
        entityType: string;
        tier: string;
        district: string;
        approvalStatus: string;
      }[];
      govParticipants: {
        id: string;
        departmentName: string;
        officeName: string;
        district: string;
        officialPhone: string;
        isVerified: number;
        verificationStatus: string;
      }[];
    }>('/api/admin/membership-system/overview');
  },

  updateAdminMembershipPlanConfig(
    id: string,
    payload: {
      priceInr?: number;
      upgradePriceInr?: number | null;
      maxPosts?: number | null;
      validityDays?: number;
      isActive?: boolean;
    }
  ) {
    return request<{ updated: boolean }>(
      `/api/admin/membership-system/plans/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    );
  },

  updateAdminSubscriptionTierOrStatus(
    id: string,
    payload: { tier?: string; status?: string; notes?: string }
  ) {
    return request<{ updated: boolean }>(
      `/api/admin/membership-system/subscriptions/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    );
  },

  approveAdminEPage(id: string, approvalStatus: 'APPROVED' | 'REJECTED') {
    return request<{ updated: boolean }>(
      `/api/admin/membership-system/epages/${encodeURIComponent(id)}/approval`,
      { method: 'PATCH', body: JSON.stringify({ approvalStatus }) }
    );
  },

  verifyAdminGovernmentParticipant(id: string, isVerified: boolean) {
    return request<{ updated: boolean }>(
      `/api/admin/membership-system/government/${encodeURIComponent(id)}/verify`,
      { method: 'PATCH', body: JSON.stringify({ isVerified }) }
    );
  },

  getAdminProfileSystemOverview() {
    return request<{
      pricing: {
        id: string;
        profileType: string;
        category: string;
        planName: string;
        amountInr: number;
        validityDays: number;
      }[];
      profiles: {
        id: string;
        ownerUserId: string;
        profileType: string;
        category: string;
        title: string;
        district: string;
        phone: string;
        planName: string;
        amountInr: number;
        paymentStatus: string;
        approvalStatus: string;
        validityDays: number;
        expiresAt: string | null;
      }[];
      payments: {
        id: string;
        transactionId: string;
        profileName: string;
        category: string;
        planName: string;
        amountInr: number;
        paymentStatus: string;
        createdAt: string;
      }[];
      byCategory: Record<string, number>;
    }>('/api/admin/profile-system/overview');
  },

  updateAdminProfileSystemProfile(
    id: string,
    payload: { approvalStatus?: string; paymentStatus?: string; validityDays?: number }
  ) {
    return request<{ updated: boolean }>(
      `/api/admin/profile-system/profiles/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    );
  },

  updateAdminDemoPricing(id: string, payload: { amountInr?: number; validityDays?: number }) {
    return request<{ updated: boolean }>(
      `/api/admin/profile-system/pricing/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    );
  },

  getAdminDynamicCategories() {
    return request<{
      categories: {
        id: string;
        name: string;
        icon: string;
        profileType: string;
        approvalStatus: string;
        isActive: number;
      }[];
      subcategories: {
        id: string;
        categoryId: string;
        name: string;
        icon: string;
        approvalStatus: string;
        isActive: number;
      }[];
    }>('/api/admin/dynamic-categories');
  },

  updateAdminDynamicCategory(
    id: string,
    payload: { name?: string; icon?: string; approvalStatus?: string; isActive?: boolean }
  ) {
    return request<{ updated: boolean }>(
      `/api/admin/dynamic-categories/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    );
  },

  updateAdminDynamicSubcategory(
    id: string,
    payload: { name?: string; icon?: string; approvalStatus?: string; isActive?: boolean }
  ) {
    return request<{ updated: boolean }>(
      `/api/admin/dynamic-subcategories/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    );
  },

  resolveMonitoringError(errorId: string) {
    return request<{ resolved: boolean; errorId: string }>(
      `/api/admin/monitoring/errors/${encodeURIComponent(errorId)}/resolve`,
      { method: 'PATCH' }
    );
  },

  createCustomer(payload: {
    fullName: string;
    email?: string;
    phone: string;
    district?: string;
    planName?: string;
    status?: string;
  }) {
    return request<{ id: string }>('/api/admin/customers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getActivityLogs() {
    return request<{
      logs: {
        id: string;
        admin_username: string;
        action: string;
        reason: string;
        details: string;
        created_at: string;
      }[];
    }>('/api/admin/activity-logs');
  },

  getAdminLocationsTree() {
    return request<{
      states: { id: string; name: string; code: string; country: string }[];
      districts: { id: string; state_id: string; name: string }[];
      cities: {
        id: string;
        district_id: string;
        districtName: string;
        state_id: string;
        name: string;
        isUserCreated: boolean;
      }[];
    }>('/api/admin/locations/tree');
  },

  addAdminCity(districtId: string, name: string) {
    return request<{ city: { id: string; name: string } }>(
      '/api/admin/locations/cities',
      {
        method: 'POST',
        body: JSON.stringify({ districtId, name }),
      }
    );
  },

  deleteAdminCity(cityId: string) {
    return request<{ deleted: boolean; id: string }>(
      `/api/admin/locations/cities/${encodeURIComponent(cityId)}`,
      { method: 'DELETE' }
    );
  },

  addAdminDistrict(name: string, stateId = 'tn') {
    return request<{ district: { id: string; name: string } }>(
      '/api/admin/locations/districts',
      {
        method: 'POST',
        body: JSON.stringify({ stateId, name }),
      }
    );
  },

  getPricingOverview() {
    return request<{
      prices: {
        key: string;
        label: string;
        groupName: string;
        priceInr: number;
        rankingTotalInr?: number | null;
        rankingUpgradeInr?: number | null;
        creditsGranted: number;
        description: string | null;
        isActive: boolean;
      }[];
      stats: {
        totalRevenueInr: number;
        successfulCount: number;
        failedCount: number;
        teamPurchasesCount: number;
        totalCreditsIssued: number;
      };
      transactions: {
        id: string;
        userId: string;
        pricingKey: string;
        categoryLabel: string;
        targetType: string;
        amountInr: number;
        status: string;
        razorpayOrderId: string;
        razorpayPaymentId: string | null;
        failureReason: string | null;
        createdAt: string;
      }[];
      creditsSummary: {
        userId: string;
        remainingCredits: number;
        totalPurchasedCredits: number;
        updatedAt: string;
      }[];
    }>('/api/admin/pricing');
  },

  updateCategoryPrice(
    key: string,
    payload: { priceInr?: number; rankingTotalInr?: number | null; isActive?: boolean; label?: string }
  ) {
    return request<{
      price: {
        key: string;
        label: string;
        groupName: string;
        priceInr: number;
        rankingTotalInr?: number | null;
        rankingUpgradeInr?: number | null;
        creditsGranted: number;
        description: string | null;
        isActive: boolean;
      };
    }>(`/api/admin/pricing/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getAdminRankings(filters?: { category?: string; district?: string }) {
    const params = new URLSearchParams();
    if (filters?.category) params.set('category', filters.category);
    if (filters?.district) params.set('district', filters.district);
    const qs = params.toString();
    return request<{
      rankings: {
        rank: number;
        rankingId: string;
        targetType: string;
        targetId: string;
        pricingKey: string;
        categoryKey: string;
        district: string;
        title: string;
        subtitle: string;
        imageUrl: string | null;
        engagementScore: number;
        viewsCount: number;
        likesCount: number;
        reviewsCount: number;
        avgRating: number;
        activatedAt: string;
        expiresAt: string | null;
        isActive: boolean;
        suspiciousFlag: boolean;
        suspiciousReason: string;
      }[];
      total: number;
    }>(`/api/admin/rankings${qs ? `?${qs}` : ''}`);
  },

  toggleAdminRankingEligibility(id: string, isActive: boolean) {
    return request<{
      ok: boolean;
      rankingId: string;
      isActive: boolean;
    }>(`/api/admin/rankings/${encodeURIComponent(id)}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ isActive }),
    });
  },
};
