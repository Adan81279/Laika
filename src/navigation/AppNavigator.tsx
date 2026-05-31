// src/navigation/AppNavigator.tsx
import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccessibilityContext } from '../context/AccessibilityContext';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';

// Screens
import { LoginScreen }        from '../screens/LoginScreen';
import { RegisterScreen }     from '../screens/RegisterScreen';
import { HomeScreen }         from '../screens/HomeScreen';
import { EventDetailScreen }  from '../screens/EventDetailScreen';
import { CartScreen }         from '../screens/CartScreen';
import { ProfileScreen }      from '../screens/ProfileScreen';
import { AdminScreen }        from '../screens/AdminScreen';
import { MerchandiseScreen }  from '../screens/MerchandiseScreen';

import { colors }                  from '../theme/colors';
import { fontSizes, fontWeights }  from '../theme/typography';
import { spacing }                 from '../theme/spacing';

// ─── Types ────────────────────────────────────────────────────
type AuthStack = 'login' | 'register';
type AppStack =
  | { screen: 'home' }
  | { screen: 'eventDetail'; eventId: string }
  | { screen: 'cart' }
  | { screen: 'merchandise'; eventId?: string }
  | { screen: 'profile' }
  | { screen: 'admin' };

// ─── Tab definitions ──────────────────────────────────────────
const USER_TABS = [
  { key: 'home',        icon: '🏠', label: 'Inicio'  },
  { key: 'merchandise', icon: '👕', label: 'Tienda'  },
  { key: 'cart',        icon: '🛒', label: 'Carrito' },
  { key: 'profile',     icon: '👤', label: 'Perfil'  },
] as const;

const ADMIN_TABS = [
  { key: 'home',    icon: '🏠', label: 'Inicio'  },
  { key: 'admin',   icon: '⚙️', label: 'Admin'   },
  { key: 'cart',    icon: '🛒', label: 'Carrito' },
  { key: 'profile', icon: '👤', label: 'Perfil'  },
] as const;

// ─── Tab Bar ─────────────────────────────────────────────────
interface TabBarProps {
  activeTab: string;
  onTabPress: (key: string) => void;
  cartBadge?: number;
  isAdmin?: boolean;
}

const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabPress, cartBadge, isAdmin }) => {
  const { highContrast, scaleFactor } = useContext(AccessibilityContext);
  const insets = useSafeAreaInsets();
  const bg = highContrast ? colors.highContrast.surface : colors.background.surface;
  const tabs = isAdmin ? ADMIN_TABS : USER_TABS;

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: bg,
          borderTopColor: highContrast ? colors.highContrast.border : colors.border.default,
          paddingBottom: insets.bottom > 0 ? insets.bottom : spacing.sm,
        },
      ]}
      accessibilityRole="tablist"
    >
      {tabs.map(tab => {
        const active = activeTab === tab.key;
        const activeColor = highContrast ? colors.highContrast.primary : colors.primary;
        const inactiveColor = highContrast ? colors.highContrast.text : colors.text.secondary;

        return (
          <TouchableOpacity
            key={tab.key}
            style={styles.tabItem}
            onPress={() => onTabPress(tab.key)}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
          >
            <View style={styles.tabIconWrap}>
              <Text style={{ fontSize: fontSizes.lg * Math.min(scaleFactor, 1.2) }}>
                {tab.icon}
              </Text>
              {tab.key === 'cart' && cartBadge !== undefined && cartBadge > 0 && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{cartBadge > 9 ? '9+' : cartBadge}</Text>
                </View>
              )}
            </View>
            <Text style={[
              styles.tabLabel,
              {
                color: active ? activeColor : inactiveColor,
                fontSize: fontSizes.xs * scaleFactor,
                fontWeight: active ? fontWeights.semibold : fontWeights.regular,
              },
            ]}>
              {tab.label}
            </Text>
            {active && (
              <View style={[styles.tabIndicator, { backgroundColor: activeColor }]} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ─── Guest Banner ─────────────────────────────────────────────
const GuestBanner: React.FC<{ onRegister: () => void }> = ({ onRegister }) => {
  const { scaleFactor } = useContext(AccessibilityContext);
  return (
    <View style={styles.guestBanner}>
      <Text style={[styles.guestText, { fontSize: fontSizes.xs * scaleFactor }]}>
        👀 Modo Invitado — Funciones limitadas
      </Text>
      <TouchableOpacity
        onPress={onRegister}
        accessibilityRole="button"
        accessibilityLabel="Crear cuenta para acceso completo"
      >
        <Text style={[styles.guestCta, { fontSize: fontSizes.xs * scaleFactor }]}>
          Crear cuenta →
        </Text>
      </TouchableOpacity>
    </View>
  );
};

// ─── Main Navigator ───────────────────────────────────────────
export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { totalItems } = useCart();
  const { highContrast } = useContext(AccessibilityContext);

  const [authScreen, setAuthScreen]       = useState<AuthStack>('login');
  const [currentScreen, setCurrentScreen] = useState<AppStack>({ screen: 'home' });
  const [activeTab, setActiveTab]         = useState('home');

  const isAdmin = user?.role === 'admin';
  const isGuest = user?.role === 'guest';
  const bg = highContrast ? colors.highContrast.background : colors.background.dark;

  // ── Loading splash ──────────────────────────────────────────
  if (isLoading) {
    return (
      <View style={[styles.splash, { backgroundColor: colors.background.dark }]}>
        <Text style={styles.splashEmoji}>🎫</Text>
        <Text style={styles.splashTitle}>TicketMaster</Text>
      </View>
    );
  }

  // ── Auth flow ───────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top', 'bottom']}>
        {authScreen === 'login' ? (
          <LoginScreen onNavigateToRegister={() => setAuthScreen('register')} />
        ) : (
          <RegisterScreen onNavigateToLogin={() => setAuthScreen('login')} />
        )}
      </SafeAreaView>
    );
  }

  // ── Navigation helpers ──────────────────────────────────────
  const goTo = (screen: AppStack) => {
    setCurrentScreen(screen);
    const tabScreens = ['home', 'merchandise', 'cart', 'profile', 'admin'];
    if (tabScreens.includes(screen.screen)) {
      setActiveTab(screen.screen);
    }
  };

  const handleTabPress = (key: string) => {
    setActiveTab(key);
    setCurrentScreen({ screen: key as any });
  };

  // ── Screen renderer ─────────────────────────────────────────
  const renderScreen = () => {
    switch (currentScreen.screen) {
      case 'home':
        return (
          <HomeScreen
            onEventPress={id => goTo({ screen: 'eventDetail', eventId: id })}
          />
        );
      case 'eventDetail':
        return (
          <EventDetailScreen
            eventId={currentScreen.eventId}
            onBack={() => goTo({ screen: 'home' })}
            onCartPress={() => goTo({ screen: 'cart' })}
          />
        );
      case 'cart':
        return (
          <CartScreen
            onBack={() => goTo({ screen: 'home' })}
            onCheckout={() => { goTo({ screen: 'home' }); setActiveTab('home'); }}
          />
        );
      case 'merchandise':
        return (
          <MerchandiseScreen
            onBack={() => goTo({ screen: 'home' })}
            onCartPress={() => goTo({ screen: 'cart' })}
          />
        );
      case 'profile':
        return <ProfileScreen />;
      case 'admin':
        return <AdminScreen />;
      default:
        return (
          <HomeScreen
            onEventPress={id => goTo({ screen: 'eventDetail', eventId: id })}
          />
        );
    }
  };

  const showTabBar = currentScreen.screen !== 'eventDetail';

  // ── Main app ────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top']}>
      {isGuest && (
        <GuestBanner onRegister={() => setAuthScreen('register')} />
      )}
      <View style={styles.screenContainer}>
        {renderScreen()}
      </View>
      {showTabBar && (
        <TabBar
          activeTab={activeTab}
          onTabPress={handleTabPress}
          cartBadge={totalItems}
          isAdmin={isAdmin}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe:            { flex: 1 },
  splash:          { flex: 1, alignItems: 'center', justifyContent: 'center' },
  splashEmoji:     { fontSize: 80 },
  splashTitle:     { color: colors.primary, fontSize: fontSizes.xxl, fontWeight: fontWeights.extrabold, marginTop: spacing.md },
  screenContainer: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: spacing.sm,
  },
  tabItem:      { flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.xs },
  tabIconWrap:  { position: 'relative' },
  tabLabel:     {},
  tabBadge: {
    position: 'absolute', top: -4, right: -8,
    backgroundColor: colors.primary, borderRadius: 10,
    minWidth: 18, height: 18,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  tabBadgeText:  { color: colors.white, fontSize: 10, fontWeight: fontWeights.bold },
  tabIndicator:  { position: 'absolute', bottom: -spacing.xs, height: 2, width: '60%', borderRadius: 2 },
  guestBanner: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.status.warning + '22',
    paddingHorizontal: spacing.base, paddingVertical: spacing.xs,
    borderBottomWidth: 1, borderBottomColor: colors.status.warning + '44',
  },
  guestText: { color: colors.status.warning, fontWeight: fontWeights.medium },
  guestCta:  { color: colors.primary, fontWeight: fontWeights.bold },
});
