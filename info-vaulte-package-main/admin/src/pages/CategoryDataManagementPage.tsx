import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminApi } from '../api/adminApi';
import {
  AdminAuditRecord,
  AdminCategoryProfileRecord,
  AdminContributorRecord,
  AdminDistrictRecord,
  AdminGovAppRecord,
  AdminTrainRecord,
} from '../types/admin';

type SubTab =
  | 'approvals'
  | 'profiles'
  | 'gov_apps'
  | 'trains'
  | 'districts'
  | 'locations'
  | 'contributors'
  | 'directory'
  | 'clubs';

export const CategoryDataManagementPage: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('approvals');
  const [loading, setLoading] = useState(true);

  const [pendingProfiles, setPendingProfiles] = useState<
    AdminCategoryProfileRecord[]
  >([]);
  const [pendingGovApps, setPendingGovApps] = useState<AdminGovAppRecord[]>([]);
  const [pendingTrains, setPendingTrains] = useState<AdminTrainRecord[]>([]);
  const [auditHistory, setAuditHistory] = useState<AdminAuditRecord[]>([]);

  const [profiles, setProfiles] = useState<AdminCategoryProfileRecord[]>([]);
  const [catFilter, setCatFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const [govApps, setGovApps] = useState<AdminGovAppRecord[]>([]);
  const [trains, setTrains] = useState<AdminTrainRecord[]>([]);
  const [transportUpdates, setTransportUpdates] = useState<
    {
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
    }[]
  >([]);
  const [districts, setDistricts] = useState<AdminDistrictRecord[]>([]);
  const [contributors, setContributors] = useState<AdminContributorRecord[]>(
    []
  );

  // Contributor form
  const [cUserId, setCUserId] = useState('');
  const [cFullName, setCFullName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cRole, setCRole] = useState('CONTRIBUTOR');
  const [cCategories, setCCategories] = useState('trains,government');
  const [cDistricts, setCDistricts] = useState('Coimbatore');

  // Directory Subcategories & Tourist Places
  const [dirSubcategories, setDirSubcategories] = useState<
    { id: string; mainCategoryId: string; groupTitle: string; name: string; icon: string }[]
  >([]);
  const [touristPlaces, setTouristPlaces] = useState<
    { id: string; name: string; district: string; address: string; timings?: string | null }[]
  >([]);
  const [newSubMainCat, setNewSubMainCat] = useState('shops');
  const [newSubGroup, setNewSubGroup] = useState('General');
  const [newSubName, setNewSubName] = useState('');
  const [tpName, setTpName] = useState('');
  const [tpDistrict, setTpDistrict] = useState('Coimbatore');
  const [tpAddress, setTpAddress] = useState('');
  const [tpDesc, setTpDesc] = useState('');
  const [tpImage, setTpImage] = useState('');
  const [tpTimings, setTpTimings] = useState('');

  // Dynamic Clubs & ClubTypes
  const [adminClubs, setAdminClubs] = useState<
    {
      id: string;
      clubName: string;
      requestedClubType: string;
      clubTypeId: string | null;
      clubTypeName: string;
      district: string;
      city: string;
      contactPerson: string;
      phone: string;
      registrationStatus: string;
      paymentStatus: string;
      amountInr: number;
      isActive: boolean;
    }[]
  >([]);
  const [adminClubTypes, setAdminClubTypes] = useState<
    {
      id: string;
      name: string;
      normalizedName: string;
      icon: string;
      approvalStatus: string;
      isVisible: number;
      isActive: number;
      activeClubCount: number;
      totalClubCount: number;
    }[]
  >([]);
  const [mergeSourceId, setMergeSourceId] = useState('');
  const [mergeTargetId, setMergeTargetId] = useState('');
  const [clubError, setClubError] = useState('');
  const [dynCategories, setDynCategories] = useState<
    { id: string; name: string; icon: string; profileType: string; approvalStatus: string; isActive: number }[]
  >([]);
  const [dynSubcategories, setDynSubcategories] = useState<
    { id: string; categoryId: string; name: string; icon: string; approvalStatus: string; isActive: number }[]
  >([]);
  const [tnDistricts, setTnDistricts] = useState<{ id: string; name: string }[]>([]);
  const [tnCities, setTnCities] = useState<
    { id: string; district_id: string; districtName: string; name: string; isUserCreated: boolean }[]
  >([]);
  const [newTnDistrict, setNewTnDistrict] = useState('');
  const [newCityDistrictId, setNewCityDistrictId] = useState('');
  const [newCityName, setNewCityName] = useState('');
  const [locError, setLocError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [approvalsRes, profRes, appsRes, trainsRes, distRes, contribRes, updRes, dirSubRes, tpRes, clubsRes, clubTypesRes, dynRes, locTreeRes] =
        await Promise.all([
          adminApi.getPendingApprovalsAndAudit(),
          adminApi.getCategoryProfiles({
            category: catFilter,
            status: statusFilter,
            search: search.trim() || undefined,
          }),
          adminApi.getAdminGovApplications(),
          adminApi.getAdminTrains(),
          adminApi.getAdminDistricts(),
          adminApi.getAdminContributors(),
          adminApi.getAdminTransportUpdates(),
          adminApi.getDirectorySubcategories(),
          adminApi.getTouristPlaces(),
          adminApi.getAdminClubs().catch(() => ({ clubs: [] })),
          adminApi.getAdminClubTypes().catch(() => ({ clubTypes: [] })),
          adminApi.getAdminDynamicCategories().catch(() => ({ categories: [], subcategories: [] })),
          adminApi.getAdminLocationsTree().catch(() => ({ states: [], districts: [], cities: [] })),
        ]);
      setTnDistricts(locTreeRes.districts || []);
      setTnCities(locTreeRes.cities || []);
      if (!newCityDistrictId && locTreeRes.districts?.length) {
        setNewCityDistrictId(locTreeRes.districts[0].id);
      }
      setPendingProfiles(approvalsRes.pendingProfiles);
      setPendingGovApps(approvalsRes.pendingGovApps);
      setPendingTrains(approvalsRes.pendingTrains);
      setAuditHistory(approvalsRes.history);
      setProfiles(profRes.profiles);
      setGovApps(appsRes.applications);
      setTrains(trainsRes.trains);
      setDistricts(distRes.districts);
      setContributors(contribRes.contributors);
      setTransportUpdates(updRes.updates || []);
      setDirSubcategories(dirSubRes.subcategories || []);
      setTouristPlaces(tpRes.places || []);
      setAdminClubs(clubsRes.clubs || []);
      setAdminClubTypes(clubTypesRes.clubTypes || []);
      setDynCategories(dynRes.categories || []);
      setDynSubcategories(dynRes.subcategories || []);
    } catch {
      // Ignore transient load error
    } finally {
      setLoading(false);
    }
  }, [catFilter, statusFilter, search]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveContributor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cUserId.trim() || !cFullName.trim() || !cEmail.trim()) return;
    await adminApi.saveAdminContributor({
      userId: cUserId.trim(),
      fullName: cFullName.trim(),
      email: cEmail.trim(),
      role: cRole,
      assignedCategories: cCategories
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      assignedDistricts: cDistricts
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setCUserId('');
    setCFullName('');
    setCEmail('');
    await loadAll();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Sub-navigation */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {(
            [
              ['approvals', `Pending Approvals (${pendingProfiles.length + pendingGovApps.length + pendingTrains.length})`],
              ['profiles', 'Services, Transport & Gov'],
              ['gov_apps', 'Government Applications'],
              ['trains', 'Local Train Schedules'],
              ['districts', `Districts (${districts.length})`],
              ['locations', `TN Cities (${tnCities.length})`],
              ['contributors', 'Contributors & Roles'],
              ['directory', 'Directory & Tourist Places'],
              ['clubs', `Clubs & Categories (${adminClubs.length})`],
            ] as [SubTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={subTab === key ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setSubTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="btn-secondary" onClick={loadAll}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="card">Loading category management data...</div>
      ) : null}

      {subTab === 'approvals' ? (
        <>
          <div className="card">
            <h2 className="card-title">Pending Category Profiles</h2>
            {pendingProfiles.length === 0 ? (
              <p className="card-subtitle">No pending category profiles.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>District</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingProfiles.map((p) => (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 700 }}>{p.title}</td>
                        <td>{p.categoryKey}</td>
                        <td>{p.district || '—'}</td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={async () => {
                              await adminApi.updateCategoryProfileApproval(
                                p.id,
                                'APPROVED'
                              );
                              loadAll();
                            }}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={async () => {
                              await adminApi.updateCategoryProfileApproval(
                                p.id,
                                'REJECTED',
                                'Requires corrections'
                              );
                              loadAll();
                            }}
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="card-title">Audit History</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Entity</th>
                    <th>Action</th>
                    <th>Transition</th>
                    <th>Actor</th>
                  </tr>
                </thead>
                <tbody>
                  {auditHistory.map((a) => (
                    <tr key={a.id}>
                      <td>{a.createdAt.slice(0, 19).replace('T', ' ')}</td>
                      <td>
                        {a.entityType} ({a.entityId})
                      </td>
                      <td>{a.action}</td>
                      <td>
                        {a.previousStatus || 'NEW'} → {a.newStatus}
                      </td>
                      <td>
                        {a.actorRole} ({a.actorId})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}

      {subTab === 'profiles' ? (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                Services, Transport & Government Profiles
              </h2>
              <p className="card-subtitle">
                Filter, approve, reject, or suspend category profiles
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="filter-input"
              placeholder="Search title, owner, district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="filter-input"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              <option value="services">Services</option>
              <option value="transport">Transport</option>
              <option value="government">Government</option>
              <option value="clubs">Clubs</option>
            </select>
            <select
              className="filter-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="DRAFT">DRAFT</option>
              <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </select>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>District</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>{p.title}</td>
                    <td>{p.categoryKey}</td>
                    <td>{p.ownerName || p.ownerId}</td>
                    <td>{p.district || '—'}</td>
                    <td>
                      <span className="badge badge-neutral">
                        {p.approvalStatus}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateCategoryProfileApproval(
                            p.id,
                            'APPROVED'
                          );
                          loadAll();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateCategoryProfileApproval(
                            p.id,
                            'SUSPENDED'
                          );
                          loadAll();
                        }}
                      >
                        Suspend
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 22,
              marginBottom: 8,
            }}
          >
            <h3 className="card-title">
              Community Transport Updates ({transportUpdates.length})
            </h3>
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await adminApi.purgeExpiredTransportUpdates();
                loadAll();
              }}
            >
              Remove Expired
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title / Service</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Reports</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transportUpdates.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.title}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {u.transportType} • {u.serviceNameOrNumber}
                      </div>
                    </td>
                    <td>
                      {u.startingLocation} → {u.destination}
                    </td>
                    <td>{u.status}</td>
                    <td>{u.reportCount}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'APPROVED'
                          );
                          loadAll();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'REJECTED'
                          );
                          loadAll();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {subTab === 'gov_apps' ? (
        <div className="card">
          <h2 className="card-title">Government Applications</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Department</th>
                  <th>District</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {govApps.map((g) => (
                  <tr key={g.id}>
                    <td style={{ fontWeight: 700 }}>{g.applicationName}</td>
                    <td>{g.departmentName}</td>
                    <td>{g.district || 'Statewide'}</td>
                    <td>{g.approvalStatus}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateGovAppApproval(g.id, 'APPROVED');
                          loadAll();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateGovAppApproval(g.id, 'REJECTED');
                          loadAll();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 22,
              marginBottom: 8,
            }}
          >
            <h3 className="card-title">
              Community Transport Updates ({transportUpdates.length})
            </h3>
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await adminApi.purgeExpiredTransportUpdates();
                loadAll();
              }}
            >
              Remove Expired
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title / Service</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Reports</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transportUpdates.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.title}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {u.transportType} • {u.serviceNameOrNumber}
                      </div>
                    </td>
                    <td>
                      {u.startingLocation} → {u.destination}
                    </td>
                    <td>{u.status}</td>
                    <td>{u.reportCount}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'APPROVED'
                          );
                          loadAll();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'REJECTED'
                          );
                          loadAll();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {subTab === 'trains' ? (
        <div className="card">
          <h2 className="card-title">Local Train Schedules & Verification</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Train</th>
                  <th>Route</th>
                  <th>District</th>
                  <th>Verification</th>
                  <th>Approval</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {trains.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 700 }}>
                      {t.trainNumber} • {t.trainName}
                    </td>
                    <td>
                      {t.startingStation} → {t.destinationStation}
                    </td>
                    <td>{t.district}</td>
                    <td>{t.verificationStatus}</td>
                    <td>{t.approvalStatus}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateTrainApproval(
                            t.id,
                            'APPROVED',
                            'VERIFIED'
                          );
                          loadAll();
                        }}
                      >
                        Verify & Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateTrainApproval(
                            t.id,
                            'REJECTED',
                            'UNVERIFIED'
                          );
                          loadAll();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 22,
              marginBottom: 8,
            }}
          >
            <h3 className="card-title">
              Community Transport Updates ({transportUpdates.length})
            </h3>
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await adminApi.purgeExpiredTransportUpdates();
                loadAll();
              }}
            >
              Remove Expired
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title / Service</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Reports</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transportUpdates.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.title}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {u.transportType} • {u.serviceNameOrNumber}
                      </div>
                    </td>
                    <td>
                      {u.startingLocation} → {u.destination}
                    </td>
                    <td>{u.status}</td>
                    <td>{u.reportCount}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'APPROVED'
                          );
                          loadAll();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'REJECTED'
                          );
                          loadAll();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {subTab === 'districts' ? (
        <div className="card">
          <h2 className="card-title">Tamil Nadu Districts Management</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>District</th>
                  <th>Code</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {districts.map((d) => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 700 }}>{d.name}</td>
                    <td>{d.code}</td>
                    <td>{d.isActive ? 'Active' : 'Disabled'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.toggleAdminDistrict(d.id, !d.isActive);
                          loadAll();
                        }}
                      >
                        {d.isActive ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 22,
              marginBottom: 8,
            }}
          >
            <h3 className="card-title">
              Community Transport Updates ({transportUpdates.length})
            </h3>
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await adminApi.purgeExpiredTransportUpdates();
                loadAll();
              }}
            >
              Remove Expired
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title / Service</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Reports</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transportUpdates.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.title}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {u.transportType} • {u.serviceNameOrNumber}
                      </div>
                    </td>
                    <td>
                      {u.startingLocation} → {u.destination}
                    </td>
                    <td>{u.status}</td>
                    <td>{u.reportCount}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'APPROVED'
                          );
                          loadAll();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'REJECTED'
                          );
                          loadAll();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {subTab === 'contributors' ? (
        <div className="card">
          <h2 className="card-title">Contributor & Role Assignments</h2>
          <form
            onSubmit={handleSaveContributor}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <input
              className="filter-input"
              placeholder="User ID (e.g. CUST-...)"
              value={cUserId}
              onChange={(e) => setCUserId(e.target.value)}
            />
            <input
              className="filter-input"
              placeholder="Full Name"
              value={cFullName}
              onChange={(e) => setCFullName(e.target.value)}
            />
            <input
              className="filter-input"
              placeholder="Email"
              value={cEmail}
              onChange={(e) => setCEmail(e.target.value)}
            />
            <select
              className="filter-input"
              value={cRole}
              onChange={(e) => setCRole(e.target.value)}
            >
              <option value="CONTRIBUTOR">CONTRIBUTOR</option>
              <option value="DISTRICT_MANAGER">DISTRICT_MANAGER</option>
              <option value="CATEGORY_MANAGER">CATEGORY_MANAGER</option>
            </select>
            <input
              className="filter-input"
              placeholder="Categories (comma-sep)"
              value={cCategories}
              onChange={(e) => setCCategories(e.target.value)}
            />
            <input
              className="filter-input"
              placeholder="Districts (comma-sep)"
              value={cDistricts}
              onChange={(e) => setCDistricts(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              Assign Contributor
            </button>
          </form>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Assigned Categories</th>
                  <th>Assigned Districts</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {contributors.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{c.fullName}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {c.userId} • {c.email}
                      </div>
                    </td>
                    <td>{c.role}</td>
                    <td>{c.assignedCategories.join(', ') || '—'}</td>
                    <td>{c.assignedDistricts.join(', ') || '—'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.deleteAdminContributor(c.id);
                          loadAll();
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 22,
              marginBottom: 8,
            }}
          >
            <h3 className="card-title">
              Community Transport Updates ({transportUpdates.length})
            </h3>
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                await adminApi.purgeExpiredTransportUpdates();
                loadAll();
              }}
            >
              Remove Expired
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title / Service</th>
                  <th>Route</th>
                  <th>Status</th>
                  <th>Reports</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transportUpdates.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.title}</div>
                      <div style={{ fontSize: 12, color: '#6B7280' }}>
                        {u.transportType} • {u.serviceNameOrNumber}
                      </div>
                    </td>
                    <td>
                      {u.startingLocation} → {u.destination}
                    </td>
                    <td>{u.status}</td>
                    <td>{u.reportCount}</td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'APPROVED'
                          );
                          loadAll();
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={async () => {
                          await adminApi.updateAdminTransportUpdateStatus(
                            u.id,
                            'REJECTED'
                          );
                          loadAll();
                        }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {subTab === 'directory' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2 className="card-title">Custom Directory Subcategories ({dirSubcategories.length})</h2>
            <p className="card-subtitle">
              Add new subcategories to any of the 12 Main Categories in StoreMate.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newSubName.trim()) return;
                await adminApi.createDirectorySubcategory({
                  mainCategoryId: newSubMainCat,
                  groupTitle: newSubGroup.trim() || 'General',
                  name: newSubName.trim(),
                });
                setNewSubName('');
                loadAll();
              }}
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}
            >
              <select
                className="filter-input"
                value={newSubMainCat}
                onChange={(e) => setNewSubMainCat(e.target.value)}
              >
                <option value="shops">Shops</option>
                <option value="services">Services</option>
                <option value="transport">Transport</option>
                <option value="emergency">Emergency</option>
                <option value="temples">Temples & Spiritual Places</option>
                <option value="sports">Sports</option>
                <option value="clubs">Clubs & Communities</option>
                <option value="education">Education</option>
                <option value="real_estate">Real Estate & Construction</option>
                <option value="events">Events & Functions</option>
                <option value="agriculture">Agriculture & Farming</option>
              </select>
              <input
                type="text"
                className="filter-input"
                placeholder="Group Title (e.g. Retail & Shopping)"
                value={newSubGroup}
                onChange={(e) => setNewSubGroup(e.target.value)}
              />
              <input
                type="text"
                className="filter-input"
                placeholder="Subcategory Name"
                value={newSubName}
                onChange={(e) => setNewSubName(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                Add Subcategory
              </button>
            </form>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Main Category</th>
                    <th>Group</th>
                    <th>Subcategory Name</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dirSubcategories.map((s) => (
                    <tr key={s.id}>
                      <td>{s.mainCategoryId}</td>
                      <td>{s.groupTitle}</td>
                      <td style={{ fontWeight: 700 }}>{s.name}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.deleteDirectorySubcategory(s.id);
                            loadAll();
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Verified Tourist Places ({touristPlaces.length})</h2>
            <p className="card-subtitle">
              Add district-wise verified tourist destinations for Tamil Nadu.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!tpName.trim() || !tpDistrict.trim() || !tpAddress.trim()) return;
                await adminApi.createTouristPlace({
                  name: tpName.trim(),
                  district: tpDistrict.trim(),
                  address: tpAddress.trim(),
                  shortDescription: tpDesc.trim(),
                  imageUrl: tpImage.trim() || undefined,
                  timings: tpTimings.trim() || undefined,
                });
                setTpName('');
                setTpAddress('');
                setTpDesc('');
                setTpImage('');
                setTpTimings('');
                loadAll();
              }}
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}
            >
              <input
                type="text"
                className="filter-input"
                placeholder="Place Name"
                value={tpName}
                onChange={(e) => setTpName(e.target.value)}
              />
              <input
                type="text"
                className="filter-input"
                placeholder="District (e.g. Nilgiris)"
                value={tpDistrict}
                onChange={(e) => setTpDistrict(e.target.value)}
              />
              <input
                type="text"
                className="filter-input"
                placeholder="Address"
                value={tpAddress}
                onChange={(e) => setTpAddress(e.target.value)}
              />
              <input
                type="text"
                className="filter-input"
                placeholder="Timings (e.g. 6:00 AM - 6:00 PM)"
                value={tpTimings}
                onChange={(e) => setTpTimings(e.target.value)}
              />
              <input
                type="text"
                className="filter-input"
                placeholder="Short Description"
                value={tpDesc}
                onChange={(e) => setTpDesc(e.target.value)}
              />
              <input
                type="text"
                className="filter-input"
                placeholder="Image URL (optional)"
                value={tpImage}
                onChange={(e) => setTpImage(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                Add Tourist Place
              </button>
            </form>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>District</th>
                    <th>Address</th>
                    <th>Timings</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {touristPlaces.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 700 }}>{p.name}</td>
                      <td>{p.district}</td>
                      <td>{p.address}</td>
                      <td>{p.timings || '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.deleteTouristPlace(p.id);
                            loadAll();
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {subTab === 'directory' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 18 }}>
          <div className="card">
            <h2 className="card-title">User-Created Categories ({dynCategories.length})</h2>
            <p className="card-subtitle">
              Approve or reject user-submitted categories and subcategories. Rejecting a category does not delete the creator&apos;s listing.
            </p>
            <div className="table-wrap" style={{ marginTop: 10 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Profile Type</th>
                    <th>Icon</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dynCategories.map((dc) => (
                    <tr key={dc.id}>
                      <td style={{ fontWeight: 700 }}>{dc.name}</td>
                      <td>{dc.profileType}</td>
                      <td>{dc.icon}</td>
                      <td>{dc.approvalStatus} ({dc.isActive ? 'Active' : 'Inactive'})</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={async () => {
                            await adminApi.updateAdminDynamicCategory(dc.id, {
                              approvalStatus: 'APPROVED',
                              isActive: true,
                            });
                            loadAll();
                          }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.updateAdminDynamicCategory(dc.id, {
                              approvalStatus: 'REJECTED',
                            });
                            loadAll();
                          }}
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.updateAdminDynamicCategory(dc.id, {
                              isActive: !dc.isActive,
                            });
                            loadAll();
                          }}
                        >
                          {dc.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="card-title" style={{ marginTop: 16 }}>
              User-Created Subcategories ({dynSubcategories.length})
            </h3>
            <div className="table-wrap" style={{ marginTop: 8 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Subcategory Name</th>
                    <th>Parent Category ID</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dynSubcategories.map((ds) => (
                    <tr key={ds.id}>
                      <td style={{ fontWeight: 700 }}>{ds.name}</td>
                      <td>{ds.categoryId}</td>
                      <td>{ds.approvalStatus}</td>
                      <td style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={async () => {
                            await adminApi.updateAdminDynamicSubcategory(ds.id, {
                              approvalStatus: 'APPROVED',
                              isActive: true,
                            });
                            loadAll();
                          }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.updateAdminDynamicSubcategory(ds.id, {
                              approvalStatus: 'REJECTED',
                            });
                            loadAll();
                          }}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {subTab === 'clubs' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {clubError ? (
            <div className="card" style={{ borderColor: '#FCA5A5', background: '#FEF2F2', color: '#991B1B' }}>
              {clubError}
            </div>
          ) : null}

          <div className="card">
            <h2 className="card-title">Club Registrations ({adminClubs.length})</h2>
            <p className="card-subtitle">
              Review registration status and payment status separately. Approving a PAID club automatically creates or reuses its dynamic Club Category.
            </p>
            <div className="table-wrap" style={{ marginTop: 12 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Club Name</th>
                    <th>Requested Type</th>
                    <th>Location</th>
                    <th>Payment</th>
                    <th>Registration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminClubs.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{c.clubName}</div>
                        <div style={{ fontSize: 12, color: '#6B7280' }}>
                          {c.contactPerson} • {c.phone}
                        </div>
                      </td>
                      <td>{c.clubTypeName || c.requestedClubType}</td>
                      <td>
                        {c.city}, {c.district}
                      </td>
                      <td>
                        <span className="badge badge-neutral">
                          {c.paymentStatus} (₹{c.amountInr})
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-neutral">
                          {c.registrationStatus}
                        </span>
                      </td>
                      <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={async () => {
                            setClubError('');
                            try {
                              await adminApi.approveAdminClub(c.id, {
                                clubTypeName: c.requestedClubType,
                              });
                              loadAll();
                            } catch (err: unknown) {
                              setClubError(
                                err instanceof Error ? err.message : 'Approval failed'
                              );
                            }
                          }}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.rejectOrSuspendAdminClub(c.id, 'suspend');
                            loadAll();
                          }}
                        >
                          Suspend
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.rejectOrSuspendAdminClub(c.id, 'reject');
                            loadAll();
                          }}
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.deleteAdminClub(c.id);
                            loadAll();
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2 className="card-title">Dynamic Club Categories ({adminClubTypes.length})</h2>
            <p className="card-subtitle">
              Manage auto-created categories, icons, visibility, and merge duplicates.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
              <select
                className="filter-input"
                value={mergeSourceId}
                onChange={(e) => setMergeSourceId(e.target.value)}
              >
                <option value="">Duplicate Category (Source)...</option>
                {adminClubTypes.map((ct) => (
                  <option key={ct.id} value={ct.id}>
                    {ct.name} ({ct.totalClubCount})
                  </option>
                ))}
              </select>
              <select
                className="filter-input"
                value={mergeTargetId}
                onChange={(e) => setMergeTargetId(e.target.value)}
              >
                <option value="">Merge Into (Target)...</option>
                {adminClubTypes.map((ct) => (
                  <option key={ct.id} value={ct.id}>
                    {ct.name} ({ct.totalClubCount})
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn-primary"
                onClick={async () => {
                  if (!mergeSourceId || !mergeTargetId || mergeSourceId === mergeTargetId) return;
                  await adminApi.mergeAdminClubTypes(mergeSourceId, mergeTargetId);
                  setMergeSourceId('');
                  setMergeTargetId('');
                  loadAll();
                }}
              >
                Merge Duplicates
              </button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Icon</th>
                    <th>Active / Total Clubs</th>
                    <th>Visibility</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminClubTypes.map((ct) => (
                    <tr key={ct.id}>
                      <td style={{ fontWeight: 700 }}>{ct.name}</td>
                      <td>
                        <select
                          className="filter-input"
                          value={ct.icon}
                          onChange={async (e) => {
                            await adminApi.updateAdminClubType(ct.id, {
                              icon: e.target.value,
                            });
                            loadAll();
                          }}
                        >
                          <option value="award">award</option>
                          <option value="trophy">trophy</option>
                          <option value="sparkles">sparkles</option>
                          <option value="heart-pulse">heart-pulse</option>
                          <option value="book-open">book-open</option>
                          <option value="briefcase">briefcase</option>
                          <option value="compass">compass</option>
                          <option value="trees">trees</option>
                        </select>
                      </td>
                      <td>
                        {ct.activeClubCount} / {ct.totalClubCount}
                      </td>
                      <td>{ct.isVisible ? 'Visible' : 'Hidden'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={async () => {
                            await adminApi.updateAdminClubType(ct.id, {
                              isVisible: !ct.isVisible,
                            });
                            loadAll();
                          }}
                        >
                          {ct.isVisible ? 'Hide' : 'Show'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {subTab === 'locations' ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: 0 }}>Tamil Nadu Location Management (State → District → City)</h3>
          {locError && <div className="error-banner">{locError}</div>}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="form-input"
              style={{ maxWidth: 240 }}
              value={newTnDistrict}
              onChange={(e) => setNewTnDistrict(e.target.value)}
              placeholder="New District Name"
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={async () => {
                if (!newTnDistrict.trim()) return;
                setLocError('');
                try {
                  await adminApi.addAdminDistrict(newTnDistrict.trim());
                  setNewTnDistrict('');
                  loadAll();
                } catch (e) {
                  setLocError(e instanceof Error ? e.message : 'Failed to add district');
                }
              }}
            >
              + Add District
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select
              className="select-input"
              style={{ maxWidth: 220 }}
              value={newCityDistrictId}
              onChange={(e) => setNewCityDistrictId(e.target.value)}
            >
              {tnDistricts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              className="form-input"
              style={{ maxWidth: 240 }}
              value={newCityName}
              onChange={(e) => setNewCityName(e.target.value)}
              placeholder="New City / Town Name"
            />
            <button
              type="button"
              className="btn-primary"
              style={{ width: 'auto' }}
              onClick={async () => {
                if (!newCityDistrictId || !newCityName.trim()) return;
                setLocError('');
                try {
                  await adminApi.addAdminCity(newCityDistrictId, newCityName.trim());
                  setNewCityName('');
                  loadAll();
                } catch (e) {
                  setLocError(e instanceof Error ? e.message : 'Failed to add city');
                }
              }}
            >
              + Add City
            </button>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>District</th>
                  <th>City / Town</th>
                  <th>Source</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tnCities.map((c) => (
                  <tr key={c.id}>
                    <td>{c.districtName}</td>
                    <td style={{ fontWeight: 700 }}>{c.name}</td>
                    <td>
                      <span className={`badge ${c.isUserCreated ? 'badge-pending' : 'badge-success'}`}>
                        {c.isUserCreated ? 'User Added' : 'System'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={async () => {
                          await adminApi.deleteAdminCity(c.id);
                          loadAll();
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};
