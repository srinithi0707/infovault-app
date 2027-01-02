import React, { useCallback, useEffect, useState } from 'react';
import {
  Linking,
  LogBox,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AnimatedLaunchScreen } from './src/components/AnimatedLaunchScreen';
import { AppErrorBoundary } from './src/components/AppErrorBoundary';
import { BottomNavBar } from './src/components/BottomNavBar';
import { IosPwaInstallBanner } from './src/components/IosPwaInstallBanner';
import { TopHeader } from './src/components/TopHeader';
import {
  BannerSkeleton,
  CategoryGridSkeleton,
  ListingCardsSkeleton,
  LocationSelectorSkeleton,
} from './src/components/Skeleton';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LikesProvider } from './src/context/LikesContext';
import {
  LocationBrandingProvider,
  useLocationBranding,
} from './src/context/LocationBrandingContext';
import {
  ModalNotificationKind,
  NotificationModalProvider,
  notifyModal,
} from './src/context/NotificationModalContext';
import {
  DataCacheProvider,
  useDataCache,
} from './src/context/DataCacheContext';
import { EliteModeProvider, useEliteMode } from './src/context/EliteModeContext';
import { LanguageProvider } from './src/context/LanguageContext';
import {
  CareerProfile,
  MembershipTier,
  SAMPLE_CAREER_PROFILES,
} from './src/data/careerProfiles';
import { ALL_DISTRICTS_OPTION } from './src/data/districts';
import {
  GOV_ANNOUNCEMENTS,
  GOV_APPLICATIONS,
  GOV_OFFICES,
} from './src/data/governmentData';
import { GOV_APP_CATEGORIES_24 } from './src/data/govCategoriesData';
import {
  AccountPlanType,
  AppUser,
  hasActiveVipAccess,
  INITIAL_PAYMENTS,
  INITIAL_SUPPORT_TICKETS,
  MembershipRecord,
  PaymentTransaction,
  SupportTicket,
} from './src/data/membershipData';
import { AppLanguage } from './src/i18n/translations';
import { useHardwareBack } from './src/hooks/useHardwareBack';
import { AccountHistoryScreen } from './src/screens/AccountHistoryScreen';
import { AdminEmergencyScreen } from './src/screens/AdminEmergencyScreen';
import { AdminFormBuilderScreen } from './src/screens/AdminFormBuilderScreen';
import { AuthScreens } from './src/screens/AuthScreens';
import { BusinessProfileScreen } from './src/screens/BusinessProfileScreen';
import { BusTimingsScreen } from './src/screens/BusTimingsScreen';
import { CareerHubScreen } from './src/screens/CareerHubScreen';
import { CareerProfileDetailScreen } from './src/screens/CareerProfileDetailScreen';
import { CategoryScreen } from './src/screens/CategoryScreen';
import { ClubCategoryScreen } from './src/screens/ClubCategoryScreen';
import { ClubCreateEditScreen } from './src/screens/ClubCreateEditScreen';
import { ClubDetailScreen } from './src/screens/ClubDetailScreen';
import { ClubsMainScreen } from './src/screens/ClubsMainScreen';
import { EducationMainScreen } from './src/screens/EducationMainScreen';
import { EducationCreateEditScreen } from './src/screens/EducationCreateEditScreen';
import { EducationDetailScreen } from './src/screens/EducationDetailScreen';
import { AccommodationMainScreen } from './src/screens/AccommodationMainScreen';
import { AccommodationCreateEditScreen } from './src/screens/AccommodationCreateEditScreen';
import { AccommodationDetailScreen } from './src/screens/AccommodationDetailScreen';
import { EventsMainScreen } from './src/screens/EventsMainScreen';
import { EventCreateEditScreen } from './src/screens/EventCreateEditScreen';
import { EventDetailScreen } from './src/screens/EventDetailScreen';
import { RealEstateMainScreen } from './src/screens/RealEstateMainScreen';
import { RealEstateCreateEditScreen } from './src/screens/RealEstateCreateEditScreen';
import { RealEstateDetailScreen } from './src/screens/RealEstateDetailScreen';
import type { EducationInstitutionTypeKey } from './src/data/educationCategoriesConfig';
import type { EventGroupKey } from './src/data/eventsCategoriesConfig';
import { CreateCategoryScreen } from './src/screens/CreateCategoryScreen';
import { CreateProfileWizardScreen } from './src/screens/CreateProfileWizardScreen';
import { EBadgeDetailsScreen } from './src/screens/EBadgeDetailsScreen';
import { EPageScreen } from './src/screens/EPageScreen';
import { EmergencyDetailScreen } from './src/screens/EmergencyDetailScreen';
import { EmergencyProfileFormScreen } from './src/screens/EmergencyProfileFormScreen';
import { EmergencyScreen } from './src/screens/EmergencyScreen';
import { GovCategoryDetailScreen } from './src/screens/GovCategoryDetailScreen';
import { GovOfficeCategoryScreen } from './src/screens/GovOfficeCategoryScreen';
import {
  GovDetailPayload,
  GovServiceDetailScreen,
} from './src/screens/GovServiceDetailScreen';
import { GovManagementCreateScreen } from './src/screens/GovManagementCreateScreen';
import { GovernmentScreen } from './src/screens/GovernmentScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LanguageSelectionScreen } from './src/screens/LanguageSelectionScreen';
import { ListingDetailScreen } from './src/screens/ListingDetailScreen';
import { ManageAccountsScreen } from './src/screens/ManageAccountsScreen';
import { MenuScreen } from './src/screens/MenuScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { PaymentHistoryScreen } from './src/screens/PaymentHistoryScreen';
import { PortfolioProfileScreen } from './src/screens/PortfolioProfileScreen';
import { ProjectDetailScreen } from './src/screens/ProjectDetailScreen';
import { ServiceCreateEditScreen } from './src/screens/ServiceCreateEditScreen';
import { ServiceDetailViewScreen } from './src/screens/ServiceDetailViewScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ShopBusinessViewScreen } from './src/screens/ShopBusinessViewScreen';
import { ShopCreateEditScreen } from './src/screens/ShopCreateEditScreen';
import { SubcategoryDirectoryScreen } from './src/screens/SubcategoryDirectoryScreen';
import { TouristPlacesScreen } from './src/screens/TouristPlacesScreen';
import { TouristTravelsScreen } from './src/screens/TouristTravelsScreen';
import { TrainScheduleCreateScreen } from './src/screens/TrainScheduleCreateScreen';
import { TrainTimingsScreen } from './src/screens/TrainTimingsScreen';
import { TransportCreateEditScreen } from './src/screens/TransportCreateEditScreen';
import { TransportDetailViewScreen } from './src/screens/TransportDetailViewScreen';
import { UpcomingFeaturesScreen } from './src/screens/UpcomingFeaturesScreen';
import { VipMembersScreen } from './src/screens/VipMembersScreen';
import { getLocalItem, setLocalItem } from './src/services/localStorageService';
import { COLORS } from './src/theme/theme';
import { ScreenRoute, TabRoute } from './src/types';

SplashScreen.preventAutoHideAsync().catch(() => {});

function StoreMateRoot() {
  const {
    authStatus,
    user,
    updateLanguagePreference,
  } = useAuth();
  const membership = null;
  const {
    home,
    menu,
    notifications,
    markAllNotificationsRead,
    clearAllNotifications,
    retryHome,
    retryMenu,
    retryNotifications,
  } = useDataCache();
  const { setEBadgeNavigator } = useEliteMode();

  useEffect(() => {
    setEBadgeNavigator(() => {
      setRouteStack([{ name: 'tabs', tab: 'home' }]);
    });
  }, [setEBadgeNavigator]);

  const [showLaunchSplash, setShowLaunchSplash] = useState(true);
  const [languageChecked, setLanguageChecked] = useState(false);
  const [needsLanguageSelection, setNeedsLanguageSelection] = useState(false);
  const [homeRefreshKey, setHomeRefreshKey] = useState(0);

  const showToast = useCallback(
    (kind: ModalNotificationKind, title: string, message?: string) => {
      notifyModal({ kind, title, message });
    },
    []
  );
  const [routeStack, setRouteStack] = useState<ScreenRoute[]>([
    { name: 'tabs', tab: 'home' },
  ]);
  const { selectedDistrict, setSelectedDistrict } = useLocationBranding();
  const [payments, setPayments] =
    useState<PaymentTransaction[]>(INITIAL_PAYMENTS);
  const [tickets, setTickets] = useState<SupportTicket[]>(
    INITIAL_SUPPORT_TICKETS
  );
  const [language, setLanguage] = useState<AppLanguage>('en');

  const currentUserId = user?.id || '';
  const [viewerMembership] = useState<MembershipTier>('none');
  const [careerProfiles, setCareerProfiles] = useState<CareerProfile[]>(
    SAMPLE_CAREER_PROFILES
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (document.getElementById('storemate-web-input-reset')) return;
    const style = document.createElement('style');
    style.id = 'storemate-web-input-reset';
    style.textContent = `
      input, textarea {
        border: none;
        outline: none !important;
        box-shadow: none !important;
        -webkit-appearance: none;
        appearance: none;
      }
      input:focus, textarea:focus {
        outline: none !important;
        box-shadow: none !important;
      }
    `;
    document.head.appendChild(style);
  }, []);

  useEffect(() => {
    getLocalItem('storemate_language')
      .then((saved) => {
        const cleaned = saved ? saved.replace(/^"|"$/g, '') : '';
        if (cleaned === 'en' || cleaned === 'ta') {
          setLanguage(cleaned);
          setNeedsLanguageSelection(false);
        } else {
          setNeedsLanguageSelection(true);
        }
      })
      .catch(() => {
        setNeedsLanguageSelection(true);
      })
      .finally(() => {
        setLanguageChecked(true);
      });
  }, []);

  const handleCompleteLanguageSelection = async (selectedLang: AppLanguage) => {
    setLanguage(selectedLang);
    setNeedsLanguageSelection(false);
    await setLocalItem('storemate_language', selectedLang).catch(() => {});
    updateLanguagePreference(selectedLang).catch(() => {});
  };

  const handleChangeLanguage = (lang: AppLanguage) => {
    setLanguage(lang);
    updateLanguagePreference(lang).catch(() => {});
    setLocalItem('storemate_language', lang).catch(() => {});
  };

  const handleSubmitTicket = (
    topic: string,
    subject: string,
    description: string
  ) => {
    const newTicket: SupportTicket = {
      id: `TKT-${Math.floor(3000 + Math.random() * 6999)}`,
      topic,
      subject,
      description,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setTickets((prev) => [newTicket, ...prev]);
  };

  const handlePressHomeVip = () => {
    pushRoute({ name: 'vipMembers' });
  };

  const currentRoute = routeStack[routeStack.length - 1];
  const unreadCount = notifications.data.filter((n) => n.unread).length;

  const pushRoute = useCallback((route: ScreenRoute) => {
    setRouteStack((prev) => [...prev, route]);
  }, []);

  const popRoute = useCallback(() => {
    setRouteStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const switchTab = useCallback((tab: TabRoute) => {
    setRouteStack([{ name: 'tabs', tab }]);
  }, []);

  const handleHardwareBack = useCallback(() => {
    if (routeStack.length > 1) {
      popRoute();
      return true;
    }
    if (currentRoute.name === 'tabs' && currentRoute.tab !== 'home') {
      switchTab('home');
      return true;
    }
    return false;
  }, [routeStack.length, currentRoute, popRoute, switchTab]);

  useHardwareBack(handleHardwareBack);

  useEffect(() => {
    const openPortfolioFromUrl = (url: string | null | undefined) => {
      if (!url) return;
      const match = url.match(/(?:infovault:\/\/|\/)portfolio\/([^/?#]+)/i);
      if (!match?.[1]) return;
      const portfolioId = decodeURIComponent(match[1]);
      if (!portfolioId) return;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(portfolioId);
      if (isUuid) {
        pushRoute({
          name: 'portfolioProfile',
          mode: 'view',
          profileId: portfolioId,
        });
      } else {
        pushRoute({
          name: 'careerProfileDetail',
          profileId: portfolioId,
        });
      }
    };

    Linking.getInitialURL().then(openPortfolioFromUrl).catch(() => {});
    const sub = Linking.addEventListener('url', ({ url }) => {
      openPortfolioFromUrl(url);
    });
    return () => {
      sub.remove();
    };
  }, [pushRoute]);

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
  };

  const handleSaveCareerProfile = (saved: CareerProfile) => {
    if (saved.ownerId !== currentUserId) return;
    setCareerProfiles((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [saved, ...prev];
    });
    popRoute();
  };

  const handleDeleteCareerProfile = (target: CareerProfile) => {
    if (target.ownerId !== currentUserId) return;
    setCareerProfiles((prev) => prev.filter((p) => p.id !== target.id));
    if (currentRoute.name === 'careerProfileDetail') {
      popRoute();
    }
  };

  const renderScreen = () => {
    if (currentRoute.name === 'govOfficeCategory') {
      return (
        <GovOfficeCategoryScreen
          categoryName={currentRoute.categoryName}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onBack={popRoute}
          onSelectOffice={(office) =>
            pushRoute({
              name: 'govServiceDetail',
              detailKind: 'office',
              itemId: office.id,
            })
          }
        />
      );
    }

    if (currentRoute.name === 'govAppCategory') {
      return (
        <GovCategoryDetailScreen
          categoryId={currentRoute.categoryId}
          onBack={popRoute}
          onSelectApplication={(app) =>
            pushRoute({
              name: 'govServiceDetail',
              detailKind: 'application',
              itemId: app.id,
            })
          }
        />
      );
    }

    if (currentRoute.name === 'govServiceDetail') {
      let payload: GovDetailPayload;
      if (currentRoute.detailKind === 'office') {
        const office =
          GOV_OFFICES.find((o) => o.id === currentRoute.itemId) ??
          GOV_OFFICES[0];
        payload = { kind: 'office', data: office };
      } else if (currentRoute.detailKind === 'application') {
        const allCategoryApps = GOV_APP_CATEGORIES_24.flatMap(
          (c) => c.applications
        );
        const app =
          allCategoryApps.find((a) => a.id === currentRoute.itemId) ??
          GOV_APPLICATIONS.find((a) => a.id === currentRoute.itemId) ??
          GOV_APPLICATIONS[0];
        payload = { kind: 'application', data: app };
      } else {
        const ann =
          GOV_ANNOUNCEMENTS.find((a) => a.id === currentRoute.itemId) ??
          GOV_ANNOUNCEMENTS[0];
        payload = { kind: 'announcement', data: ann };
      }
      return <GovServiceDetailScreen payload={payload} onBack={popRoute} />;
    }

    if (currentRoute.name === 'busTimings') {
      return (
        <BusTimingsScreen initialTitle={currentRoute.title} onBack={popRoute} />
      );
    }

    if (currentRoute.name === 'trainTimings') {
      return (
        <TrainTimingsScreen
          initialTitle={currentRoute.title}
          onBack={popRoute}
        />
      );
    }

    if (currentRoute.name === 'careerProfileDetail') {
      const profile =
        careerProfiles.find((p) => p.id === currentRoute.profileId) ??
        careerProfiles[0];
      return (
        <CareerProfileDetailScreen
          profile={profile}
          isOwner={profile.ownerId === currentUserId}
          viewerMembership={viewerMembership}
          onBack={popRoute}
          onEdit={(p) =>
            pushRoute({ name: 'portfolioProfile', mode: 'edit', profileId: p.id })
          }
          onDelete={handleDeleteCareerProfile}
        />
      );
    }

    if (currentRoute.name === 'emergencyDetail') {
      return (
        <EmergencyDetailScreen
          providerId={currentRoute.providerId}
          onBack={popRoute}
        />
      );
    }

    if (currentRoute.name === 'adminEmergency') {
      return <AdminEmergencyScreen onBack={popRoute} />;
    }

    if (currentRoute.name === 'category') {
      return (
        <CategoryScreen
          categoryId={currentRoute.categoryId}
          initialSubcategory={currentRoute.subcategoryName}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onBack={popRoute}
          onSelectListing={(listingId) =>
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(listingId)
              ? pushRoute({ name: 'businessProfile', mode: 'view', profileId: listingId })
              : pushRoute({ name: 'listingDetail', listingId })
          }
        />
      );
    }

    if (currentRoute.name === 'subcategoryDirectory') {
      return (
        <SubcategoryDirectoryScreen
          mainCategoryId={currentRoute.mainCategoryId}
          onBack={popRoute}
          onSelectSubcategory={(mainCategoryId, subcategoryName) =>
            pushRoute({
              name: 'category',
              categoryId: mainCategoryId,
              subcategoryName,
            })
          }
          onSelectTouristDistrict={(district) =>
            pushRoute({ name: 'touristPlaces', district })
          }
          onOpenTouristPlaces={() =>
            pushRoute({
              name: 'touristPlaces',
              district:
                selectedDistrict && selectedDistrict !== ALL_DISTRICTS_OPTION
                  ? selectedDistrict
                  : 'All',
            })
          }
          onOpenTouristTravels={() => pushRoute({ name: 'touristTravels' })}
        />
      );
    }

    if (currentRoute.name === 'touristPlaces') {
      return (
        <TouristPlacesScreen
          district={currentRoute.district}
          onBack={popRoute}
        />
      );
    }

    if (currentRoute.name === 'touristTravels') {
      return (
        <TouristTravelsScreen
          initialDistrict={selectedDistrict}
          onBack={popRoute}
          onCreateProfile={() => pushRoute({ name: 'transportCreateEdit' })}
          onSelectProfile={(profileId) =>
            pushRoute({ name: 'transportDetailView', profileId })
          }
        />
      );
    }

    if (currentRoute.name === 'clubsMain') {
      return (
        <ClubsMainScreen
          onBack={popRoute}
          onCreateClub={(clubId) => pushRoute({ name: 'clubCreateEdit', clubId })}
          onSelectClubCategory={(cat) =>
            pushRoute({
              name: 'clubCategory',
              clubTypeId: cat.id,
              clubTypeName: cat.name,
              clubTypeIcon: cat.icon,
            })
          }
          onSelectClubDetail={(clubId) => pushRoute({ name: 'clubDetail', clubId })}
          onRequireAuth={() => {}}
        />
      );
    }

    if (currentRoute.name === 'clubCreateEdit') {
      return (
        <ClubCreateEditScreen
          editingClubId={currentRoute.clubId}
          onBack={popRoute}
          onCompleted={(club) => {
            showToast(
              'success',
              'Club Registration Updated',
              `${club.clubName} (${club.registrationStatus.replace(/_/g, ' ')})`
            );
            popRoute();
          }}
        />
      );
    }

    if (currentRoute.name === 'clubCategory') {
      return (
        <ClubCategoryScreen
          clubTypeId={currentRoute.clubTypeId}
          clubTypeName={currentRoute.clubTypeName}
          clubTypeIcon={currentRoute.clubTypeIcon}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onBack={popRoute}
          onSelectClub={(clubId) => pushRoute({ name: 'clubDetail', clubId })}
          onCreateClub={() => pushRoute({ name: 'clubCreateEdit' })}
        />
      );
    }

    if (currentRoute.name === 'clubDetail') {
      return (
        <ClubDetailScreen
          clubId={currentRoute.clubId}
          onBack={popRoute}
          onEditClub={(clubId) => pushRoute({ name: 'clubCreateEdit', clubId })}
        />
      );
    }

    if (currentRoute.name === 'educationMain') {
      return (
        <EducationMainScreen
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onBack={popRoute}
          onCreateInstitution={(institutionId, initialTypeKey) =>
            pushRoute({ name: 'educationCreateEdit', institutionId, initialTypeKey })
          }
          onSelectInstitution={(institutionId) =>
            pushRoute({ name: 'educationDetail', institutionId })
          }
          onRequireAuth={() => switchTab('settings')}
        />
      );
    }

    if (currentRoute.name === 'educationCreateEdit') {
      return (
        <EducationCreateEditScreen
          editingId={currentRoute.institutionId}
          initialTypeKey={currentRoute.initialTypeKey as EducationInstitutionTypeKey | undefined}
          onBack={popRoute}
          onCompleted={(inst) => {
            showToast('success', 'Institution Saved', inst.institutionName);
            popRoute();
          }}
        />
      );
    }

    if (currentRoute.name === 'educationDetail') {
      return (
        <EducationDetailScreen
          institutionId={currentRoute.institutionId}
          onBack={popRoute}
          onEdit={(institutionId) =>
            pushRoute({ name: 'educationCreateEdit', institutionId })
          }
        />
      );
    }

    if (currentRoute.name === 'accommodationMain') {
      return (
        <AccommodationMainScreen
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onBack={popRoute}
          onCreateProperty={(propertyId, initialSubcategory) =>
            pushRoute({ name: 'accommodationCreateEdit', propertyId, initialSubcategory })
          }
          onSelectProperty={(propertyId) =>
            pushRoute({ name: 'accommodationDetail', propertyId })
          }
          onRequireAuth={() => switchTab('settings')}
        />
      );
    }

    if (currentRoute.name === 'accommodationCreateEdit') {
      return (
        <AccommodationCreateEditScreen
          editingId={currentRoute.propertyId}
          initialSubcategory={currentRoute.initialSubcategory}
          onBack={popRoute}
          onCompleted={(prop) => {
            showToast('success', 'Property Saved', prop.propertyName);
            popRoute();
          }}
        />
      );
    }

    if (currentRoute.name === 'accommodationDetail') {
      return (
        <AccommodationDetailScreen
          propertyId={currentRoute.propertyId}
          onBack={popRoute}
          onEdit={(propertyId) =>
            pushRoute({ name: 'accommodationCreateEdit', propertyId })
          }
        />
      );
    }

    if (currentRoute.name === 'eventsMain') {
      return (
        <EventsMainScreen
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onBack={popRoute}
          onCreateProvider={(providerId, initialGroupKey) =>
            pushRoute({ name: 'eventCreateEdit', providerId, initialGroupKey })
          }
          onSelectProvider={(providerId) =>
            pushRoute({ name: 'eventDetail', providerId })
          }
          onRequireAuth={() => switchTab('settings')}
        />
      );
    }

    if (currentRoute.name === 'eventCreateEdit') {
      return (
        <EventCreateEditScreen
          editingId={currentRoute.providerId}
          initialGroupKey={currentRoute.initialGroupKey as EventGroupKey | undefined}
          onBack={popRoute}
          onCompleted={(p) => {
            showToast('success', 'Event Service Saved', p.providerName);
            popRoute();
          }}
        />
      );
    }

    if (currentRoute.name === 'eventDetail') {
      return (
        <EventDetailScreen
          providerId={currentRoute.providerId}
          onBack={popRoute}
          onEdit={(providerId) =>
            pushRoute({ name: 'eventCreateEdit', providerId })
          }
        />
      );
    }

    if (currentRoute.name === 'realEstateMain') {
      return (
        <RealEstateMainScreen
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onBack={popRoute}
          onCreateBusiness={(businessId, initialSection) =>
            pushRoute({ name: 'realEstateCreateEdit', businessId, initialSection })
          }
          onSelectBusiness={(businessId) =>
            pushRoute({ name: 'realEstateDetail', businessId })
          }
          onRequireAuth={() => switchTab('settings')}
        />
      );
    }

    if (currentRoute.name === 'realEstateCreateEdit') {
      return (
        <RealEstateCreateEditScreen
          editingId={currentRoute.businessId}
          initialSection={currentRoute.initialSection}
          onBack={popRoute}
          onCompleted={(b) => {
            showToast('success', 'Listing Saved', b.companyName);
            popRoute();
          }}
        />
      );
    }

    if (currentRoute.name === 'realEstateDetail') {
      return (
        <RealEstateDetailScreen
          businessId={currentRoute.businessId}
          onBack={popRoute}
          onEdit={(businessId) =>
            pushRoute({ name: 'realEstateCreateEdit', businessId })
          }
        />
      );
    }

    if (currentRoute.name === 'ePage') {
      return (
        <EPageScreen
          slug={currentRoute.slug}
          onBack={popRoute}
          onRequireAuth={() => {}}
        />
      );
    }

    if (currentRoute.name === 'settings') {
      return (
        <SettingsScreen
          language={language}
          onChangeLanguage={handleChangeLanguage}
          onBack={popRoute}
          onNavigateBusiness={(mode, profileId) =>
            pushRoute({ name: 'businessProfile', mode, profileId })
          }
          onNavigatePortfolio={(mode, profileId) =>
            pushRoute({ name: 'portfolioProfile', mode, profileId })
          }
          onOpenCreateProfileWizard={(initialProfileType) =>
            pushRoute({ name: 'createProfileWizard', initialProfileType })
          }
          onOpenAdminFormBuilder={() => pushRoute({ name: 'adminFormBuilder' })}
          onOpenAdminEmergency={() => pushRoute({ name: 'adminEmergency' })}
          onSelectEmergencyProvider={(providerId) =>
            pushRoute({ name: 'emergencyDetail', providerId })
          }
          onOpenPaymentHistory={() => pushRoute({ name: 'paymentHistory' })}
          onOpenManageAccounts={() => pushRoute({ name: 'manageAccounts' })}
          onSubmitSupport={(subject, description) => {
            handleSubmitTicket('Account Support', subject, description);
            showToast('success', 'Support Request Sent', 'We received your message.');
          }}
        />
      );
    }

    if (currentRoute.name === 'businessProfile') {
      return (
        <BusinessProfileScreen
          mode={currentRoute.mode}
          profileId={currentRoute.profileId}
          onBack={popRoute}
          onSaved={() => {
            setHomeRefreshKey((k) => k + 1);
            showToast('success', 'Business Profile Saved', 'Updated on Home.');
          }}
        />
      );
    }

    if (currentRoute.name === 'portfolioProfile') {
      return (
        <PortfolioProfileScreen
          mode={currentRoute.mode}
          profileId={currentRoute.profileId}
          onBack={popRoute}
          onSaved={() => {
            setHomeRefreshKey((k) => k + 1);
            showToast('success', 'Portfolio Profile Saved', 'Updated on Career Hub.');
          }}
        />
      );
    }

    if (currentRoute.name === 'accountHistory') {
      return <AccountHistoryScreen onBack={popRoute} />;
    }

    if (currentRoute.name === 'upcomingFeatures') {
      return <UpcomingFeaturesScreen language={language} onBack={popRoute} />;
    }

    if (currentRoute.name === 'paymentHistory') {
      return <PaymentHistoryScreen onBack={popRoute} />;
    }

    if (currentRoute.name === 'manageAccounts') {
      return (
        <ManageAccountsScreen
          onBack={popRoute}
          onEditBusiness={(profileId) =>
            pushRoute({ name: 'businessProfile', mode: 'edit', profileId })
          }
          onEditPortfolio={(profileId) =>
            pushRoute({ name: 'portfolioProfile', mode: 'edit', profileId })
          }
          onEditEmergency={(profileId) =>
            pushRoute({ name: 'emergencyForm', profileId })
          }
          onChanged={() => setHomeRefreshKey((k) => k + 1)}
        />
      );
    }

    if (currentRoute.name === 'emergencyForm') {
      return (
        <EmergencyProfileFormScreen
          profileId={currentRoute.profileId}
          onBack={popRoute}
          onSaved={(providerId) => {
            setHomeRefreshKey((k) => k + 1);
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              { name: 'emergencyDetail', providerId },
            ]);
          }}
        />
      );
    }

    if (currentRoute.name === 'createProfileWizard') {
      return (
        <CreateProfileWizardScreen
          initialProfileType={currentRoute.initialProfileType}
          onBack={popRoute}
          onOpenEmergencyForm={() => pushRoute({ name: 'emergencyForm' })}
          onViewExisting={(type, profileId) => {
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              type === 'emergency'
                ? { name: 'emergencyDetail', providerId: profileId }
                : type === 'business'
                  ? { name: 'businessProfile', mode: 'view', profileId }
                  : { name: 'portfolioProfile', mode: 'view', profileId },
            ]);
          }}
          onPublished={({ profileType, profileId, category }) => {
            setHomeRefreshKey((k) => k + 1);
            showToast('success', 'Profile Saved', 'Your profile has been saved!');
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              category === 'emergency'
                ? { name: 'emergencyDetail', providerId: profileId }
                : profileType === 'business'
                  ? { name: 'businessProfile', mode: 'view', profileId }
                  : { name: 'portfolioProfile', mode: 'view', profileId },
            ]);
          }}
        />
      );
    }

    if (currentRoute.name === 'adminFormBuilder') {
      return <AdminFormBuilderScreen onBack={popRoute} />;
    }

    if (currentRoute.name === 'createCategory') {
      return (
        <CreateCategoryScreen
          onBack={popRoute}
          onCategoryCreated={(cat) => {
            showToast('success', 'Category Created', `${cat.name} is now available.`);
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              { name: 'category', categoryId: cat.profileType || 'services', subcategoryName: cat.name },
            ]);
          }}
          onSelectExistingCategory={(categoryId, categoryName) =>
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              { name: 'category', categoryId, subcategoryName: categoryName },
            ])
          }
        />
      );
    }

    if (currentRoute.name === 'listingDetail') {
      return (
        <ListingDetailScreen
          listingId={currentRoute.listingId}
          onBack={popRoute}
          onOpenProject={(projectId) =>
            pushRoute({ name: 'projectDetail', projectId })
          }
          onRequireAuth={() => {}}
        />
      );
    }

    if (currentRoute.name === 'notifications') {
      return (
        <NotificationsScreen
          isLoading={notifications.status === 'loading'}
          error={notifications.error}
          onRetry={retryNotifications}
          notifications={notifications.data}
          onMarkAllRead={handleMarkAllRead}
          onClearAll={clearAllNotifications}
          onBack={popRoute}
        />
      );
    }

    if (currentRoute.name === 'vipMembers') {
      return (
        <VipMembersScreen
          language={language}
          currentMembership={membership}
          onBack={popRoute}
          onPressUpgrade={() => pushRoute({ name: 'settings' })}
        />
      );
    }

    if (currentRoute.name === 'eBadgeDetails') {
      return (
        <EBadgeDetailsScreen
          onBack={popRoute}
          onPressUpgrade={() => pushRoute({ name: 'settings' })}
          onPressDirectory={() => pushRoute({ name: 'vipMembers' })}
        />
      );
    }

    if (currentRoute.name === 'government') {
      return (
        <GovernmentScreen
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          unreadCount={unreadCount}
          onPressNotifications={() => pushRoute({ name: 'notifications' })}
          onSelectAppCategory={(categoryId) =>
            pushRoute({ name: 'govAppCategory', categoryId })
          }
          onSelectOfficeCategory={(categoryName) =>
            pushRoute({ name: 'govOfficeCategory', categoryName })
          }
          onRequireAuth={() => {}}
          onSelectApplication={(app) =>
            pushRoute({
              name: 'govServiceDetail',
              detailKind: 'application',
              itemId: app.id,
            })
          }
          onSelectAnnouncement={(ann) =>
            pushRoute({
              name: 'govServiceDetail',
              detailKind: 'announcement',
              itemId: ann.id,
            })
          }
          onOpenBusTimings={(title) =>
            pushRoute({ name: 'busTimings', title })
          }
          onOpenTrainTimings={(title) =>
            pushRoute({ name: 'trainTimings', title })
          }
          onBack={popRoute}
        />
      );
    }

    if (currentRoute.name === 'shopCreateEdit') {
      return (
        <ShopCreateEditScreen
          shopId={currentRoute.shopId}
          onBack={popRoute}
          onSaved={(savedShopId) => {
            showToast(
              'success',
              'Shop Profile Saved!',
              'Your business profile is now ready.'
            );
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              { name: 'shopBusinessView', shopId: savedShopId },
            ]);
          }}
        />
      );
    }

    if (currentRoute.name === 'shopBusinessView') {
      return (
        <ShopBusinessViewScreen
          shopId={currentRoute.shopId}
          onBack={popRoute}
          onEditShop={(editId) =>
            pushRoute({ name: 'shopCreateEdit', shopId: editId })
          }
          onOpenProject={(projectId) =>
            pushRoute({ name: 'projectDetail', projectId })
          }
          onRequireAuth={() => {}}
        />
      );
    }

    if (currentRoute.name === 'projectDetail') {
      return (
        <ProjectDetailScreen
          projectId={currentRoute.projectId}
          onBack={popRoute}
        />
      );
    }

    if (currentRoute.name === 'serviceCreateEdit') {
      return (
        <ServiceCreateEditScreen
          profileId={currentRoute.profileId}
          onBack={popRoute}
          onSaved={(savedId) => {
            showToast('success', 'Service Profile Saved!', 'Updated in My Profiles.');
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              { name: 'serviceDetailView', profileId: savedId },
            ]);
          }}
        />
      );
    }

    if (currentRoute.name === 'serviceDetailView') {
      return (
        <ServiceDetailViewScreen
          profileId={currentRoute.profileId}
          onBack={popRoute}
          onEdit={(id) => pushRoute({ name: 'serviceCreateEdit', profileId: id })}
        />
      );
    }

    if (currentRoute.name === 'transportCreateEdit') {
      return (
        <TransportCreateEditScreen
          profileId={currentRoute.profileId}
          onBack={popRoute}
          onSaved={(savedId) => {
            showToast('success', 'Transport Profile Saved!', 'Updated in My Profiles.');
            setRouteStack((prev) => [
              ...prev.slice(0, -1),
              { name: 'transportDetailView', profileId: savedId },
            ]);
          }}
        />
      );
    }

    if (currentRoute.name === 'transportDetailView') {
      return (
        <TransportDetailViewScreen
          profileId={currentRoute.profileId}
          onBack={popRoute}
          onEdit={(id) => pushRoute({ name: 'transportCreateEdit', profileId: id })}
        />
      );
    }

    if (currentRoute.name === 'govManagementCreate') {
      return (
        <GovManagementCreateScreen
          initialMode={currentRoute.initialMode}
          onBack={popRoute}
          onSaved={() => {
            showToast('success', 'Government Submission Sent!', 'Pending admin approval.');
            popRoute();
          }}
        />
      );
    }

    if (currentRoute.name === 'trainScheduleCreate') {
      return (
        <TrainScheduleCreateScreen
          onBack={popRoute}
          onSaved={() => {
            showToast('success', 'Train Schedule Submitted!', 'Pending verification & approval.');
            popRoute();
          }}
        />
      );
    }

    if (currentRoute.name !== 'tabs') {
      return null;
    }

    switch (currentRoute.tab) {
      case 'menu':
        return (
          <MenuScreen
            isLoading={menu.status === 'loading'}
            error={menu.error}
            onRetry={retryMenu}
            unreadCount={unreadCount}
            onPressNotifications={() => pushRoute({ name: 'notifications' })}
            onPressProfile={() => pushRoute({ name: 'settings' })}
            onSelectMainCategory={(mainCategoryId) =>
              mainCategoryId === 'clubs'
                ? pushRoute({ name: 'clubsMain' })
                : mainCategoryId === 'education'
                  ? pushRoute({ name: 'educationMain' })
                  : mainCategoryId === 'rooms'
                    ? pushRoute({ name: 'accommodationMain' })
                    : mainCategoryId === 'events'
                      ? pushRoute({ name: 'eventsMain' })
                      : mainCategoryId === 'real_estate'
                        ? pushRoute({ name: 'realEstateMain' })
                        : mainCategoryId === 'government'
                      ? pushRoute({ name: 'government' })
                      : pushRoute({ name: 'subcategoryDirectory', mainCategoryId })
            }
            onSelectCategory={(categoryId, subcategoryName) =>
              pushRoute({ name: 'category', categoryId, subcategoryName })
            }
            onSelectTouristDistrict={(district) =>
              pushRoute({ name: 'touristPlaces', district })
            }
          />
        );
      case 'emergency':
        return (
          <EmergencyScreen
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
            onSelectProvider={(providerId) =>
              pushRoute({ name: 'emergencyDetail', providerId })
            }
          />
        );
      case 'career':
        return (
          <CareerHubScreen
            profiles={careerProfiles}
            currentUserId={currentUserId}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
            unreadCount={unreadCount}
            homeRefreshKey={homeRefreshKey}
            onPressNotifications={() => pushRoute({ name: 'notifications' })}
            onPressViewProfile={(p) => {
              const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(p.id);
              if (isUuid) {
                pushRoute({
                  name: 'portfolioProfile',
                  mode: 'view',
                  profileId: p.id,
                });
              } else {
                pushRoute({
                  name: 'careerProfileDetail',
                  profileId: p.id,
                });
              }
            }}
            onPressEditProfile={(p) =>
              pushRoute({
                name: 'portfolioProfile',
                mode: 'edit',
                profileId: p.id,
              })
            }
          />
        );
      case 'settings':
        return (
          <SettingsScreen
            language={language}
            onChangeLanguage={handleChangeLanguage}
            onBack={() => switchTab('home')}
            onNavigateBusiness={(mode, profileId) =>
              pushRoute({ name: 'businessProfile', mode, profileId })
            }
            onNavigatePortfolio={(mode, profileId) =>
              pushRoute({ name: 'portfolioProfile', mode, profileId })
            }
            onOpenCreateProfileWizard={(initialProfileType) =>
              pushRoute({ name: 'createProfileWizard', initialProfileType })
            }
            onOpenAdminFormBuilder={() => pushRoute({ name: 'adminFormBuilder' })}
            onOpenAdminEmergency={() => pushRoute({ name: 'adminEmergency' })}
            onSelectEmergencyProvider={(providerId) =>
              pushRoute({ name: 'emergencyDetail', providerId })
            }
            onOpenPaymentHistory={() => pushRoute({ name: 'paymentHistory' })}
            onOpenManageAccounts={() => pushRoute({ name: 'manageAccounts' })}
            onSubmitSupport={(subject, description) => {
              handleSubmitTicket('Account Support', subject, description);
              showToast('success', 'Support Request Sent', 'We received your message.');
            }}
          />
        );
      case 'home':
      default:
        return null;
    }
  };

  const renderHomeScreen = () => (
    <HomeScreen
      language={language}
      isLoading={home.status === 'loading'}
      error={home.error}
      onRetry={retryHome}
      selectedDistrict={selectedDistrict}
      onSelectDistrict={setSelectedDistrict}
      unreadCount={unreadCount}
      homeRefreshKey={homeRefreshKey}
      onPressNotifications={() => pushRoute({ name: 'notifications' })}
      onPressSettings={() => pushRoute({ name: 'settings' })}
      onSelectCategory={(categoryId) => {
        if (categoryId === 'emergency') {
          switchTab('emergency');
        } else if (categoryId === 'clubs') {
          pushRoute({ name: 'clubsMain' });
        } else if (categoryId === 'education') {
          pushRoute({ name: 'educationMain' });
        } else if (categoryId === 'rooms') {
          pushRoute({ name: 'accommodationMain' });
        } else if (categoryId === 'events') {
          pushRoute({ name: 'eventsMain' });
        } else if (categoryId === 'real_estate') {
          pushRoute({ name: 'realEstateMain' });
        } else if (categoryId === 'government') {
          pushRoute({ name: 'government' });
        } else if (categoryId === 'career') {
          switchTab('career');
        } else if (categoryId === 'transport') {
          pushRoute({ name: 'subcategoryDirectory', mainCategoryId: 'services' });
        } else if (categoryId === 'tourist') {
          pushRoute({
            name: 'touristPlaces',
            district:
              selectedDistrict && selectedDistrict !== ALL_DISTRICTS_OPTION
                ? selectedDistrict
                : 'All',
          });
        } else {
          pushRoute({ name: 'subcategoryDirectory', mainCategoryId: categoryId });
        }
      }}
      onSelectSubcategoryShortcut={(categoryId, subcategoryName) => {
        if (categoryId === 'emergency') {
          switchTab('emergency');
        } else if (categoryId === 'clubs') {
          pushRoute({ name: 'clubsMain' });
        } else if (categoryId === 'education') {
          pushRoute({ name: 'educationMain' });
        } else if (categoryId === 'rooms') {
          pushRoute({ name: 'accommodationMain' });
        } else if (categoryId === 'events') {
          pushRoute({ name: 'eventsMain' });
        } else if (categoryId === 'real_estate') {
          pushRoute({ name: 'realEstateMain' });
        } else if (categoryId === 'government') {
          pushRoute({ name: 'government' });
        } else if (categoryId === 'career') {
          switchTab('career');
        } else if (categoryId === 'transport') {
          pushRoute({ name: 'touristTravels' });
        } else if (categoryId === 'tourist' && subcategoryName === 'Tourist Places') {
          pushRoute({
            name: 'touristPlaces',
            district:
              selectedDistrict && selectedDistrict !== ALL_DISTRICTS_OPTION
                ? selectedDistrict
                : 'All',
          });
        } else {
          pushRoute({ name: 'category', categoryId, subcategoryName });
        }
      }}
      onPressViewAllCategories={() => switchTab('menu')}
      onSelectListing={(listingId) =>
        pushRoute({ name: 'listingDetail', listingId })
      }
      onSelectBusinessProfile={(businessId) => {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(businessId);
        if (isUuid) {
          pushRoute({
            name: 'businessProfile',
            mode: 'view',
            profileId: businessId,
          });
        } else {
          pushRoute({
            name: 'listingDetail',
            listingId: businessId,
          });
        }
      }}
      onSelectPortfolioProfile={(portfolioId) => {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(portfolioId);
        if (isUuid) {
          pushRoute({
            name: 'portfolioProfile',
            mode: 'view',
            profileId: portfolioId,
          });
        } else {
          pushRoute({
            name: 'careerProfileDetail',
            profileId: portfolioId,
          });
        }
      }}
      onPressGovBanner={() => pushRoute({ name: 'government' })}
    />
  );

  const handleSplashReady = useCallback(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowLaunchSplash(false);
  }, []);

  const renderStartupSkeleton = () => (
    <View style={styles.root}>
      <TopHeader
        selectedDistrict={selectedDistrict}
        onSelectDistrict={setSelectedDistrict}
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <BannerSkeleton />
        <LocationSelectorSkeleton />
        <CategoryGridSkeleton count={9} />
        <View style={{ paddingHorizontal: 16, marginTop: 14 }}>
          <ListingCardsSkeleton count={3} />
        </View>
      </ScrollView>
      <BottomNavBar
        activeTab="home"
        language={language}
        onSelectTab={switchTab}
      />
    </View>
  );

  const renderMainContent = () => {
    if (!languageChecked || authStatus === 'checking') {
      return renderStartupSkeleton();
    }

    if (needsLanguageSelection) {
      return (
        <LanguageSelectionScreen
          initialLanguage={language}
          onContinue={handleCompleteLanguageSelection}
        />
      );
    }

    if (authStatus === 'unauthenticated') {
      return <AuthScreens initialMode="login" />;
    }

    const isHomeTab = currentRoute.name === 'tabs' && currentRoute.tab === 'home';

    return (
      <>
        <View style={[styles.root, { display: isHomeTab ? 'flex' : 'none' }]}>
          {renderHomeScreen()}
        </View>
        {!isHomeTab ? renderScreen() : null}
        {currentRoute.name === 'tabs' && (
          <BottomNavBar
            activeTab={currentRoute.tab}
            language={language}
            onSelectTab={switchTab}
          />
        )}
      </>
    );
  };

  return (
    <LanguageProvider language={language} onChangeLanguage={handleChangeLanguage}>
      <View style={styles.root}>
        <StatusBar
          style={
            showLaunchSplash || needsLanguageSelection
              ? 'dark'
              : 'light'
          }
        />
        {renderMainContent()}
        {Platform.OS === 'web' && !showLaunchSplash ? <IosPwaInstallBanner /> : null}
        {showLaunchSplash && (
          <AnimatedLaunchScreen
            onReady={handleSplashReady}
            onFinish={handleSplashFinish}
          />
        )}
      </View>
    </LanguageProvider>
  );
}

LogBox.ignoreLogs([
  'Cannot record touch end without a touch start',
  'Ended a touch event which was not counted in `trackedTouchCount`',
  'VirtualizedList: You have a large list that is slow to update',
]);

export default function App() {
  return (
    <SafeAreaProvider>
      <AppErrorBoundary>
        <NotificationModalProvider>
          <AuthProvider>
            <LikesProvider>
              <EliteModeProvider>
                <DataCacheProvider>
                  <LocationBrandingProvider>
                    <StoreMateRoot />
                  </LocationBrandingProvider>
                </DataCacheProvider>
              </EliteModeProvider>
            </LikesProvider>
          </AuthProvider>
        </NotificationModalProvider>
      </AppErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  authCheckingWrap: {
    flex: 1,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  authCheckingText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
});
