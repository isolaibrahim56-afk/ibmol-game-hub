import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { supabase, supabaseConfigured } from './lib/supabase';

const games = [
  { id: 'neon-strike', title: 'Neon Strike', genre: 'Action', icon: '⚡', color: '#b8ff5c', note: 'Fast hands. Bigger score.' },
  { id: 'street-sprint', title: 'Street Sprint', genre: 'Racing', icon: '🏁', color: '#ffb45c', note: 'Race the city lights.' },
  { id: 'shadow-ops', title: 'Shadow Ops', genre: 'Action', icon: '🕶️', color: '#a99aff', note: 'Move quietly. Hit hard.' },
  { id: 'mech-arena', title: 'Mech Arena', genre: 'Combat', icon: '🤖', color: '#60d9ff', note: 'Steel meets skill.' },
  { id: 'wildlands', title: 'Wildlands Run', genre: 'Survival', icon: '🌿', color: '#76e0a0', note: 'Outlast the wild.' },
  { id: 'turbo-drift', title: 'Turbo Drift', genre: 'Racing', icon: '🏎️', color: '#ff7c74', note: 'Own every corner.' },
  { id: 'sky-raiders', title: 'Sky Raiders', genre: 'Action', icon: '🛩️', color: '#82b6ff', note: 'Take the fight airborne.' },
  { id: 'iron-fist', title: 'Iron Fist', genre: 'Combat', icon: '🥊', color: '#ff917b', note: 'One round. All heart.' },
  { id: 'deep-cover', title: 'Deep Cover', genre: 'Action', icon: '🎯', color: '#b4a3ff', note: 'Every move matters.' },
  { id: 'desert-dash', title: 'Desert Dash', genre: 'Racing', icon: '🏜️', color: '#ffc26e', note: 'Dust, speed, glory.' },
  { id: 'last-outpost', title: 'Last Outpost', genre: 'Survival', icon: '🛡️', color: '#8be0b2', note: 'Hold your ground.' },
  { id: 'pixel-patrol', title: 'Pixel Patrol', genre: 'Action', icon: '👾', color: '#c3ff70', note: 'Arcade action, reloaded.' },
  { id: 'storm-chasers', title: 'Storm Chasers', genre: 'Racing', icon: '🌩️', color: '#80d9ff', note: 'Ride out the weather.' },
  { id: 'dojo-duel', title: 'Dojo Duel', genre: 'Combat', icon: '🥋', color: '#ff9d80', note: 'Focus wins the fight.' },
  { id: 'lunar-rescue', title: 'Lunar Rescue', genre: 'Survival', icon: '🌙', color: '#b6a8ff', note: 'No one gets left behind.' },
  { id: 'afterburn', title: 'Afterburn', genre: 'Racing', icon: '🔥', color: '#ff8c67', note: 'Push past the limit.' },
  { id: 'fortress-zero', title: 'Fortress Zero', genre: 'Combat', icon: '🏰', color: '#85dfff', note: 'Defend the final gate.' },
  { id: 'jungle-raid', title: 'Jungle Raid', genre: 'Action', icon: '🐆', color: '#9de57a', note: 'A new route every run.' },
  { id: 'night-watch', title: 'Night Watch', genre: 'Survival', icon: '🌌', color: '#a39aff', note: 'Make it to daylight.' },
  { id: 'velocity-x', title: 'Velocity X', genre: 'Racing', icon: '🚀', color: '#ffb96b', note: 'The finish line is yours.' },
];

const premiumGames = [
  { id: 'monsoon-protocol', title: 'Monsoon Protocol', genre: 'Action', icon: '🌧️', color: '#65d9d1', note: 'Premium campaign · coming soon' },
  { id: 'redline-legends', title: 'Redline Legends', genre: 'Racing', icon: '🏆', color: '#ff7d80', note: 'Premium campaign · coming soon' },
  { id: 'titanfallout', title: 'Titan Fallout', genre: 'Combat', icon: '☄️', color: '#c2a6ff', note: 'Premium campaign · coming soon' },
];

const filters = ['All', 'Action', 'Racing', 'Combat', 'Survival'];

function ActionButton({ children, onPress, secondary = false, small = false }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        small && styles.buttonSmall,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary, small && styles.buttonTextSmall]}>
        {children}
      </Text>
    </Pressable>
  );
}

function GameCard({ game, onPress, locked = false, compact = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${locked ? 'View' : 'Play'} ${game.title}`}
      onPress={() => onPress(game)}
      style={({ pressed }) => [
        styles.gameCard,
        compact && styles.gameCardCompact,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.gameArt, { backgroundColor: `${game.color}20` }]}>
        <Text style={styles.gameIcon}>{game.icon}</Text>
        <Text style={styles.gameGenre}>{game.genre.toUpperCase()}</Text>
      </View>
      <Text numberOfLines={1} style={styles.gameTitle}>{game.title}</Text>
      <Text numberOfLines={1} style={styles.gameNote}>{game.note}</Text>
      <View style={styles.cardBottom}>
        <Text style={styles.freeTag}>{locked ? 'PREMIUM' : 'FREE'}</Text>
        <Text style={[styles.cardAction, locked && styles.lockedAction]}>{locked ? '↗' : '▶'}</Text>
      </View>
    </Pressable>
  );
}

function Field({ label, placeholder, value, onChangeText, secureTextEntry = false, multiline = false }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#69718a"
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        style={[styles.input, multiline && styles.messageInput]}
        autoCapitalize="none"
      />
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('home');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedGame, setSelectedGame] = useState(games[0]);
  const [seconds, setSeconds] = useState(30);
  const [playing, setPlaying] = useState(false);
  const [world, setWorld] = useState({ tick: 0, lane: 1, hazards: [], lives: 3, boostTicks: 0, shieldTicks: 0, score: 0 });
  const [user, setUser] = useState(null);
  const [modal, setModal] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminRole, setAdminRole] = useState(null);
  const [authSession, setAuthSession] = useState(null);
  const [adminList, setAdminList] = useState([]);
  const [adminNotice, setAdminNotice] = useState('');
  const [adminBusy, setAdminBusy] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState('');

  const refreshAdminList = async () => {
    if (!supabase || adminRole !== 'owner') return;
    setAdminBusy(true);
    try {
      const { data, error } = await supabase
        .from('admin_allowlist')
        .select('email, role, created_at')
        .order('created_at', { ascending: true });
      if (error) {
        setAdminNotice('Could not load administrators. Check the Supabase table migration and access policies.');
      } else {
        setAdminList(data);
      }
    } catch {
      setAdminNotice('Could not load administrators. Check the Supabase table migration and access policies.');
    } finally {
      setAdminBusy(false);
    }
  };

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAdminNotice('Could not restore the admin session. Please sign in again.');
      setAuthSession(data?.session ?? null);
    }).catch(() => {
      if (active) setAdminNotice('Could not restore the admin session. Please sign in again.');
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthSession(session);
    });
    if (Platform.OS !== 'web') {
      const handleDeepLink = async (url) => {
        if (!url?.includes('code=')) return;
        const { error } = await supabase.auth.exchangeCodeForSession(url);
        if (error) setAdminNotice('That sign-in link has expired. Request a new one.');
      };
      Linking.getInitialURL().then(handleDeepLink).catch(() => {
        setAdminNotice('Could not open the sign-in link on this device. Try the link in your browser.');
      });
      const linkSubscription = Linking.addEventListener('url', ({ url }) => handleDeepLink(url));
      return () => {
        active = false;
        subscription.unsubscribe();
        linkSubscription.remove();
      };
    }
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const syncAdminRoute = () => {
      const onAdminRoute = window.location.hash === '#/admin';
      setScreen((current) => onAdminRoute ? 'admin' : current === 'admin' ? 'home' : current);
      setModal((current) => onAdminRoute ? 'adminSignIn' : current === 'adminSignIn' ? '' : current);
      if (onAdminRoute) setAdminNotice('');
    };
    syncAdminRoute();
    window.addEventListener('hashchange', syncAdminRoute);
    return () => window.removeEventListener('hashchange', syncAdminRoute);
  }, []);

  useEffect(() => {
    if (!authSession || !supabase) {
      setAdminRole(null);
      setUser((current) => current?.role === 'owner' || current?.role === 'admin' ? null : current);
      return undefined;
    }
    setAdminRole(null);
    setUser((current) => current?.role === 'owner' || current?.role === 'admin' ? null : current);
    let active = true;
    supabase.rpc('current_admin_role').then(async ({ data, error }) => {
      if (!active) return;
      if (error) {
        setAdminNotice('Admin access is not configured yet. Contact the app owner.');
        return;
      }
      if (data !== 'owner' && data !== 'admin') {
        setAdminNotice('This email is not approved for the admin portal.');
        await supabase.auth.signOut();
        return;
      }
      setAdminRole(data);
      setUser({ name: authSession.user.email, role: data });
      setAdminEmail(authSession.user.email ?? '');
      setAdminNotice('');
      setModal('');
      setScreen('admin');
    }).catch(() => {
      if (active) setAdminNotice('Could not verify admin access. Check the Supabase connection and try again.');
    });
    return () => {
      active = false;
    };
  }, [authSession]);

  useEffect(() => {
    if (screen === 'admin' && adminRole === 'owner') refreshAdminList();
  }, [screen, adminRole]);

  useEffect(() => {
    if (!playing || seconds <= 0) return undefined;
    const timer = setTimeout(() => {
      setSeconds((remaining) => {
        if (remaining <= 1) setPlaying(false);
        return remaining - 1;
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [playing, seconds]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setWorld((current) => {
        const tick = current.tick + 1;
        const boosted = selectedGame.genre === 'Racing' && current.boostTicks > 0;
        const speed = boosted ? 14 : 9;
        const incoming = current.hazards.map((hazard) => ({
          ...hazard,
          progress: hazard.progress + speed,
        }));
        const crossing = incoming.filter((hazard) => hazard.progress >= 82 && hazard.progress - speed < 82);
        const collided = crossing.some((hazard) => hazard.lane === current.lane && current.shieldTicks === 0);
        const hazards = incoming.filter((hazard) => hazard.progress < 105 && !(
          hazard.progress >= 82 && hazard.lane === current.lane && current.shieldTicks === 0
        ));
        if (tick % 8 === 0) {
          hazards.push({
            id: tick,
            lane: Math.floor(Math.random() * 3),
            progress: 0,
            icon: selectedGame.genre === 'Racing' ? ['🚧', '🚙', '🛢️'][Math.floor(Math.random() * 3)]
              : selectedGame.genre === 'Survival' ? ['☄️', '🌪️', '🪨'][Math.floor(Math.random() * 3)]
                : ['🤖', '👾', '⚔️'][Math.floor(Math.random() * 3)],
          });
        }
        return {
          ...current,
          tick,
          hazards,
          score: current.score + (selectedGame.genre === 'Racing' && tick % 4 === 0 ? (boosted ? 15 : 10)
            : selectedGame.genre === 'Survival' && tick % 4 === 0 ? 5 : 0),
          lives: current.lives - (collided ? 1 : 0),
          boostTicks: Math.max(0, current.boostTicks - 1),
          shieldTicks: Math.max(0, current.shieldTicks - 1),
        };
      });
    }, 250);
    return () => clearInterval(timer);
  }, [playing, selectedGame]);

  useEffect(() => {
    if (world.lives === 0) setPlaying(false);
  }, [world.lives]);

  const visibleGames = useMemo(() => games.filter((game) => {
    const matchesFilter = filter === 'All' || game.genre === filter;
    const matchesSearch = `${game.title} ${game.genre}`.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  }), [filter, search]);

  const launchGame = (game) => {
    setSelectedGame(game);
    setSeconds(30);
    setWorld({ tick: 0, lane: 1, hazards: [], lives: 3, boostTicks: 0, shieldTicks: 0, score: 0 });
    setPlaying(true);
    setScreen('game');
  };

  const startRound = () => {
    setSeconds(30);
    setWorld({ tick: 0, lane: 1, hazards: [], lives: 3, boostTicks: 0, shieldTicks: 0, score: 0 });
    setPlaying(true);
  };

  const moveLane = (direction) => {
    setWorld((current) => ({ ...current, lane: Math.max(0, Math.min(2, current.lane + direction)) }));
  };

  const useGameAction = () => {
    if (selectedGame.genre === 'Racing') {
      setWorld((current) => ({ ...current, boostTicks: 8 }));
      return;
    }
    if (selectedGame.genre === 'Survival') {
      setWorld((current) => ({ ...current, shieldTicks: 5 }));
      return;
    }
    setWorld((current) => {
      const target = current.hazards.find((hazard) => (
        hazard.lane === current.lane && hazard.progress >= 25 && hazard.progress < 82
      ));
      if (!target) return current;
      return { ...current, score: current.score + 100, hazards: current.hazards.filter((hazard) => hazard.id !== target.id) };
    });
  };

  const submitPlayerSignIn = () => {
    if (!email.trim() || !password.trim()) {
      setNotice('Enter your email and password to continue.');
      return;
    }
    setUser({ name: email.split('@')[0] || 'Player', role: 'player' });
    setPassword('');
    setModal('');
    setNotice('');
  };

  const requestAdminSignIn = async () => {
    if (!supabaseConfigured || !supabase) {
      setAdminNotice('Admin sign-in is not connected yet. The app owner must finish the Supabase setup.');
      return;
    }
    if (!adminEmail.trim() || !adminEmail.includes('@')) {
      setAdminNotice('Enter the email address approved by the app owner.');
      return;
    }
    setAdminBusy(true);
    setAdminNotice('');
    const redirectTo = Platform.OS === 'web' && typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : Linking.createURL('admin-access');
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: adminEmail.trim().toLowerCase(),
        options: { emailRedirectTo: redirectTo },
      });
      setAdminNotice(error
        ? 'Could not send the sign-in link. Check the Supabase Auth email settings and try again.'
        : 'If this address is approved, a secure sign-in link will arrive by email.');
    } catch {
      setAdminNotice('Could not reach Supabase. Check the connection and try again.');
    } finally {
      setAdminBusy(false);
    }
  };

  const addAdministrator = async () => {
    const normalizedEmail = adminEmail.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setAdminNotice('Enter a valid email address to approve.');
      return;
    }
    setAdminBusy(true);
    try {
      const { error } = await supabase.from('admin_allowlist').insert({ email: normalizedEmail, role: 'admin' });
      if (error) {
        setAdminNotice(error.code === '23505' ? 'That email is already on the administrator list.' : 'Could not add that address. Check the database policies.');
      } else {
        setAdminEmail('');
        setAdminNotice('Administrator email added. They can request a secure sign-in link now.');
        await refreshAdminList();
      }
    } catch {
      setAdminNotice('Could not reach Supabase. Check the connection and try again.');
    } finally {
      setAdminBusy(false);
    }
  };

  const removeAdministrator = async () => {
    if (!pendingRemoval || !supabase) return;
    setAdminBusy(true);
    try {
      const { error } = await supabase
        .from('admin_allowlist')
        .delete()
        .eq('email', pendingRemoval)
        .eq('role', 'admin');
      setPendingRemoval('');
      if (error) {
        setAdminNotice('Could not remove that administrator. Check the database policies.');
      } else {
        setAdminNotice('Administrator access removed.');
        await refreshAdminList();
      }
    } catch {
      setPendingRemoval('');
      setAdminNotice('Could not reach Supabase. Check the connection and try again.');
    } finally {
      setAdminBusy(false);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable onPress={() => setScreen('home')} style={styles.brand}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>I</Text></View>
        <View>
          <Text style={styles.brandName}>IBMOl <Text style={styles.brandAccent}>ARCADE</Text></Text>
          <Text style={styles.brandCaption}>PLAY LOUD. PLAY YOUR WAY.</Text>
        </View>
      </Pressable>
      <Pressable
        onPress={() => user ? setModal('account') : setModal('signin')}
        style={styles.profileButton}
      >
        <Text style={styles.profileIcon}>{user ? '🙂' : '♙'}</Text>
        <Text style={styles.profileText}>{user ? user.name : 'Sign in'}</Text>
      </Pressable>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabBar}>
      {[
        ['home', '⌂', 'Home'],
        ['arcade', '✦', 'Games'],
        ['library', '▤', 'My games'],
        ['support', '◌', 'Support'],
      ].map(([id, icon, label]) => (
        <Pressable key={id} onPress={() => setScreen(id)} style={styles.tabItem}>
          <Text style={[styles.tabIcon, screen === id && styles.tabActive]}>{icon}</Text>
          <Text style={[styles.tabLabel, screen === id && styles.tabActive]}>{label}</Text>
        </Pressable>
      ))}
      {adminRole && (
        <Pressable onPress={() => setScreen('admin')} style={styles.tabItem}>
          <Text style={[styles.tabIcon, screen === 'admin' && styles.tabActive]}>⚙</Text>
          <Text style={[styles.tabLabel, screen === 'admin' && styles.tabActive]}>Admin</Text>
        </Pressable>
      )}
    </View>
  );

  const renderHome = () => (
    <>
      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <View style={styles.eyebrow}><View style={styles.liveDot} /><Text style={styles.eyebrowText}>THE ACTION STARTS HERE</Text></View>
          <Text style={styles.heroTitle}>Find your{'\n'}next <Text style={styles.limeText}>rush.</Text></Text>
          <Text style={styles.heroDescription}>Twenty free action games. One place to play, discover, and come back for more.</Text>
          <ActionButton onPress={() => setScreen('arcade')}>EXPLORE THE ARCADE  →</ActionButton>
        </View>
        <View style={styles.heroArt}>
          <Text style={styles.heroBolt}>✦</Text>
          <View style={styles.orbit}><View style={styles.orbitCore}><Text style={styles.orbitEmoji}>🎮</Text></View></View>
          <Text style={styles.heroMiniLabel}>YOUR NEXT{'\n'}MISSION</Text>
          <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>20 FREE GAMES</Text></View>
        </View>
      </View>

      <View style={styles.statsRow}>
        {[['20', 'FREE GAMES'], ['01', 'ARCADE DEMO'], ['WEEKLY', 'NEW DROPS']].map(([number, label]) => (
          <View key={label} style={styles.stat}>
            <Text style={styles.statNumber}>{number}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <View><Text style={styles.sectionKicker}>PICK UP AND PLAY</Text><Text style={styles.sectionTitle}>Featured this week</Text></View>
        <Pressable onPress={() => setScreen('arcade')}><Text style={styles.textLink}>All games  →</Text></Pressable>
      </View>
      <View style={styles.featuredCard}>
        <View style={styles.featuredArt}>
          <Text style={styles.featuredSpark}>✳</Text>
          <Text style={styles.featuredEmoji}>⚡</Text>
          <Text style={styles.featuredOrb}>◉</Text>
        </View>
        <View style={styles.featuredCopy}>
          <Text style={styles.gameGenre}>ARCADE DEMO · ACTION</Text>
          <Text style={styles.featuredTitle}>Neon Strike</Text>
          <Text style={styles.gameNote}>A 30-second reflex challenge. How high can you score?</Text>
          <ActionButton small onPress={() => launchGame(games[0])}>PLAY FREE  →</ActionButton>
        </View>
      </View>

      <View style={styles.promoCard}>
        <View style={styles.promoIcon}><Text style={styles.promoEmoji}>✨</Text></View>
        <View style={styles.promoCopy}>
          <Text style={styles.sponsoredTag}>SPONSORED SPOTLIGHT · PREVIEW</Text>
          <Text style={styles.promoTitle}>A place for the brands you love.</Text>
          <Text style={styles.promoDescription}>Partner messages will be clearly labeled and shown with your privacy in mind.</Text>
        </View>
      </View>
    </>
  );

  const renderArcade = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.sectionKicker}>THE ARCADE</Text>
        <Text style={styles.pageTitle}>Choose your next{'\n'}<Text style={styles.limeText}>adventure.</Text></Text>
        <Text style={styles.pageDescription}>Every free title is ready to preview. Pick a game to jump into a quick arcade challenge.</Text>
      </View>
      <Field label="FIND A GAME" placeholder="Search titles or genres..." value={search} onChangeText={setSearch} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {filters.map((item) => (
          <Pressable key={item} onPress={() => setFilter(item)} style={[styles.filterPill, filter === item && styles.filterSelected]}>
            <Text style={[styles.filterText, filter === item && styles.filterTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={styles.resultLabel}>{visibleGames.length} FREE GAMES</Text>
      <View style={styles.gameGrid}>
        {visibleGames.map((game) => <GameCard key={game.id} game={game} onPress={launchGame} />)}
      </View>
      <View style={styles.sectionHeader}>
        <View><Text style={styles.sectionKicker}>MORE TO DISCOVER</Text><Text style={styles.sectionTitle}>Premium games</Text></View>
      </View>
      <Text style={styles.pageDescription}>Premium titles will be available after secure checkout is connected.</Text>
      <View style={styles.gameGrid}>
        {premiumGames.map((game) => (
          <GameCard key={game.id} game={game} locked compact onPress={() => setModal('premium')} />
        ))}
      </View>
    </>
  );

  const renderGame = () => (
    <View style={styles.playScreen}>
      <Pressable onPress={() => { setPlaying(false); setScreen('arcade'); }}><Text style={styles.backLink}>←  BACK TO ARCADE</Text></Pressable>
      <View style={styles.playHeader}>
        <Text style={styles.sectionKicker}>{selectedGame.genre.toUpperCase()} RUN · ARCADE PROTOTYPE</Text>
        <Text style={styles.pageTitle}>{selectedGame.title}</Text>
        <Text style={styles.pageDescription}>
          {selectedGame.genre === 'Racing' ? 'Steer between lanes, miss the traffic, and use boost to fly down the road.'
            : selectedGame.genre === 'Survival' ? 'Watch the incoming hazards, dodge across lanes, and dash through danger.'
              : 'Move into position and strike incoming rivals before they reach you.'}
        </Text>
      </View>
      <View style={styles.scoreboard}>
        <View><Text style={styles.scoreLabel}>SCORE</Text><Text style={styles.scoreNumber}>{world.score.toString().padStart(2, '0')}</Text></View>
        <View style={styles.timerWrap}><Text style={styles.scoreLabel}>TIME</Text><Text style={styles.timerNumber}>00:{seconds.toString().padStart(2, '0')}</Text></View>
        <View style={styles.livesWrap}><Text style={styles.scoreLabel}>SHIELDS</Text><Text style={styles.livesNumber}>{'◆ '.repeat(world.lives).trim() || '—'}</Text></View>
      </View>
      <View style={[styles.arena, selectedGame.genre === 'Racing' && styles.raceArena, selectedGame.genre === 'Survival' && styles.survivalArena]}>
        <View style={styles.sceneSky}>
          <Text style={styles.sceneTitle}>{selectedGame.genre === 'Racing' ? 'NIGHT DRIVE  /  CITY CIRCUIT'
            : selectedGame.genre === 'Survival' ? 'WILDLANDS  /  SECTOR 07' : 'COMBAT ZONE  /  ROUND 01'}</Text>
          <View style={styles.sceneHorizon} />
          <View style={styles.sceneRoad}>
            {[0, 1, 2].map((lane) => (
              <View key={lane} style={styles.sceneLane}>
                {lane < 2 && <View style={styles.laneDivider} />}
              </View>
            ))}
            {world.hazards.map((hazard) => (
              <View
                key={hazard.id}
                style={[
                  styles.incomingHazard,
                  { left: `${18 + hazard.lane * 32}%`, top: `${8 + hazard.progress * 0.62}%`, transform: [{ scale: 0.65 + hazard.progress / 180 }] },
                ]}
              >
                <Text style={styles.hazardIcon}>{hazard.icon}</Text>
              </View>
            ))}
            <View style={[styles.playerSprite, { left: `${18 + world.lane * 32}%` }]}>
              <Text style={styles.playerIcon}>{selectedGame.genre === 'Racing' ? '🏎️' : selectedGame.genre === 'Survival' ? '🏃' : '🦸'}</Text>
            </View>
          </View>
          <Text style={styles.sceneStatus}>
            {world.shieldTicks > 0 ? 'DASH SHIELD ACTIVE'
              : world.boostTicks > 0 ? 'BOOST ENGAGED'
                : playing ? 'INCOMING — PICK YOUR LANE' : 'READY TO DROP IN'}
          </Text>
        </View>
        {!playing ? (
          <View style={styles.gameOverlay}>
            <View style={styles.gameOver}>
              <Text style={styles.gameOverIcon}>{world.lives === 0 ? '💥' : seconds === 0 ? '🏁' : '⚡'}</Text>
              <Text style={styles.gameOverTitle}>{world.lives === 0 ? 'RUN OVER' : seconds === 0 ? 'FINISH LINE' : 'READY TO PLAY'}</Text>
              <Text style={styles.gameOverCopy}>{world.lives === 0 || seconds === 0 ? `Final score: ${world.score}. Jump back in and beat it.` : 'Use the lane controls below. Watch the road and react to what is coming.'}</Text>
              <ActionButton onPress={startRound}>START 30-SECOND RUN</ActionButton>
            </View>
          </View>
        ) : null}
      </View>
      <View style={styles.controls}>
        <View style={styles.steeringControls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Move left" onPress={() => moveLane(-1)} style={styles.controlButton}>
            <Text style={styles.controlArrow}>←</Text><Text style={styles.controlCaption}>LEFT</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Move right" onPress={() => moveLane(1)} style={styles.controlButton}>
            <Text style={styles.controlArrow}>→</Text><Text style={styles.controlCaption}>RIGHT</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={selectedGame.genre === 'Racing' ? 'Boost' : selectedGame.genre === 'Survival' ? 'Dash' : 'Attack'} onPress={useGameAction} style={styles.actionButton}>
          <Text style={styles.actionIcon}>{selectedGame.genre === 'Racing' ? '⚡' : selectedGame.genre === 'Survival' ? '⛨' : '✦'}</Text>
          <Text style={styles.actionLabel}>{selectedGame.genre === 'Racing' ? 'BOOST' : selectedGame.genre === 'Survival' ? 'DASH' : 'STRIKE'}</Text>
        </Pressable>
      </View>
      <Text style={styles.disclaimer}>Playable arcade prototype · Original full 3D game releases would require dedicated game production.</Text>
    </View>
  );

  const renderLibrary = () => (
    <View style={styles.pageIntro}>
      <Text style={styles.sectionKicker}>YOUR COLLECTION</Text>
      <Text style={styles.pageTitle}>Your games,{'\n'}<Text style={styles.limeText}>your pace.</Text></Text>
      {user ? (
        <>
          <Text style={styles.pageDescription}>Welcome, {user.name}. Your saved games and progress will appear here once accounts are connected.</Text>
          <View style={styles.emptyState}><Text style={styles.emptyIcon}>🎮</Text><Text style={styles.emptyTitle}>Your library is warming up</Text><Text style={styles.pageDescription}>Play a quick demo or explore the arcade to find your next favorite.</Text><ActionButton onPress={() => setScreen('arcade')}>BROWSE GAMES</ActionButton></View>
        </>
      ) : (
        <>
          <Text style={styles.pageDescription}>Sign in to see your collection. This prototype doesn't store account or game data yet.</Text>
          <View style={styles.emptyState}><Text style={styles.emptyIcon}>♙</Text><Text style={styles.emptyTitle}>Your collection starts here</Text><ActionButton onPress={() => setModal('signin')}>SIGN IN</ActionButton></View>
        </>
      )}
    </View>
  );

  const renderSupport = () => (
    <View style={styles.pageIntro}>
      <Text style={styles.sectionKicker}>PLAYER CARE</Text>
      <Text style={styles.pageTitle}>We're here{'\n'}<Text style={styles.limeText}>to help.</Text></Text>
      <Text style={styles.pageDescription}>Questions, ideas, or a problem with a game? Send a note to our support team.</Text>
      <View style={styles.supportCard}>
        <Text style={styles.supportTitle}>Message support</Text>
        <Field label="YOUR EMAIL" placeholder="you@example.com" value={email} onChangeText={setEmail} />
        <Field label="HOW CAN WE HELP?" placeholder="Tell us what happened..." value={supportMessage} onChangeText={setSupportMessage} multiline />
        <ActionButton onPress={() => setNotice('Support is a preview and messages are not sent yet. Connect a helpdesk before launch.')}>SEND MESSAGE  →</ActionButton>
        {!!notice && <Text style={styles.notice}>{notice}</Text>}
      </View>
      <Text style={styles.disclaimer}>For safety, don't include passwords, payment details, or other sensitive information in support messages.</Text>
    </View>
  );

  const renderAdmin = () => {
    if (adminRole !== 'owner' && adminRole !== 'admin') {
      return <View style={styles.emptyState}><Text style={styles.emptyTitle}>Admin access restricted</Text><Text style={styles.pageDescription}>This portal is restricted to owner-approved, email-verified administrators.</Text><ActionButton secondary onPress={() => setScreen('home')}>BACK TO HOME</ActionButton></View>;
    }
    return (
      <View style={styles.pageIntro}>
        <Text style={styles.sectionKicker}>RESTRICTED · {adminRole.toUpperCase()}</Text>
        <Text style={styles.pageTitle}>Admin portal</Text>
        <Text style={styles.pageDescription}>Signed in as {authSession?.user?.email}. Only verified, approved email addresses can access this area.</Text>
        {adminRole === 'owner' ? (
          <>
            <View style={styles.adminPanel}>
              <Text style={styles.supportTitle}>Earnings & payouts</Text>
              <Text style={styles.pageDescription}>Track game sales and advertising income here after payment and ad providers are connected.</Text>
              <View style={styles.revenueGrid}>
                <View style={styles.revenueCard}>
                  <Text style={styles.revenueLabel}>GAME SALES</Text>
                  <Text style={styles.revenueValue}>Not connected</Text>
                  <Text style={styles.revenueCaption}>Store payments / web checkout</Text>
                </View>
                <View style={styles.revenueCard}>
                  <Text style={styles.revenueLabel}>AD EARNINGS</Text>
                  <Text style={styles.revenueValue}>Not connected</Text>
                  <Text style={styles.revenueCaption}>Ad network reporting</Text>
                </View>
              </View>
              <View style={styles.payoutNotice}>
                <Text style={styles.payoutIcon}>↗</Text>
                <View style={styles.payoutCopy}>
                  <Text style={styles.adminEntryEmail}>PAYOUT DESTINATION</Text>
                  <Text style={styles.revenueCaption}>Add or update bank details only in your verified payment provider account. IBMol never stores or displays the full account number.</Text>
                </View>
              </View>
              <Text style={styles.disclaimer}>No earnings or payouts are active yet. Provider accounts, app-store billing, ad-network approval, and secure server reporting must be configured first.</Text>
            </View>
            <View style={styles.adminPanel}>
            <Text style={styles.supportTitle}>Approved administrators</Text>
            <Text style={styles.pageDescription}>Add an email address to grant admin access. That person must verify the same email to sign in.</Text>
            <Field label="EMAIL TO APPROVE" placeholder="person@example.com" value={adminEmail} onChangeText={setAdminEmail} />
            <ActionButton onPress={addAdministrator}>{adminBusy ? 'PLEASE WAIT…' : 'ADD ADMIN EMAIL'}</ActionButton>
            <View style={styles.adminList}>
              {adminList.map((entry) => (
                <View key={entry.email} style={styles.adminRow}>
                  <View style={styles.adminIdentity}>
                    <Text style={styles.adminEntryEmail}>{entry.email}</Text>
                    <Text style={styles.adminEntryRole}>{entry.role.toUpperCase()}</Text>
                  </View>
                  {entry.role === 'admin' && (
                    <Pressable onPress={() => setPendingRemoval(entry.email)} style={styles.removeButton}>
                      <Text style={styles.removeButtonText}>REMOVE</Text>
                    </Pressable>
                  )}
                </View>
              ))}
              {adminList.length === 0 && <Text style={styles.disclaimer}>{adminBusy ? 'Loading approved emails…' : 'No approved emails found. Check the database setup.'}</Text>}
            </View>
            </View>
          </>
        ) : (
          <View style={styles.adminPanel}>
            <Text style={styles.supportTitle}>Administrator access</Text>
            <Text style={styles.pageDescription}>The owner manages which email addresses are allowed into the admin portal.</Text>
          </View>
        )}
        {!!adminNotice && <Text style={styles.notice}>{adminNotice}</Text>}
      </View>
    );
  };

  const renderModal = () => {
    if (!modal) return null;
    if (modal === 'account') {
      return (
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable style={styles.closeButton} onPress={() => setModal('')}><Text style={styles.closeText}>×</Text></Pressable>
            <Text style={styles.sectionKicker}>{adminRole ? 'VERIFIED ADMIN ACCOUNT' : 'PLAYER ACCOUNT'}</Text><Text style={styles.modalTitle}>Hey, {user?.name}.</Text>
            <Text style={styles.pageDescription}>{adminRole ? 'Your admin sign-in uses a verified, owner-approved email.' : 'This is a prototype player session. Account settings and saved progress are not connected yet.'}</Text>
            <ActionButton secondary onPress={async () => {
              if (adminRole && supabase) await supabase.auth.signOut();
              if (Platform.OS === 'web' && typeof window !== 'undefined') {
                window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
              }
              setUser(null);
              setAdminRole(null);
              setAuthSession(null);
              setModal('');
            }}>SIGN OUT</ActionButton>
          </View>
        </View>
      );
    }
    if (modal === 'premium') {
      return (
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable style={styles.closeButton} onPress={() => setModal('')}><Text style={styles.closeText}>×</Text></Pressable>
            <Text style={styles.sectionKicker}>PREMIUM LINEUP</Text><Text style={styles.modalTitle}>Coming soon.</Text>
            <Text style={styles.pageDescription}>Purchases aren't enabled. Secure checkout, refunds, and purchase restoration must be set up before paid games can be sold.</Text>
            <ActionButton onPress={() => setModal('')}>GOT IT</ActionButton>
          </View>
        </View>
      );
    }
    if (modal === 'adminSignIn') {
      return (
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable style={styles.closeButton} onPress={() => setModal('')}><Text style={styles.closeText}>×</Text></Pressable>
            <Text style={styles.sectionKicker}>OWNER-APPROVED ACCOUNTS ONLY</Text>
            <Text style={styles.modalTitle}>Admin sign in</Text>
            <Text style={styles.pageDescription}>Enter an email the owner added to the allowlist. We'll send a one-time secure sign-in link; there are no admin passwords in this app.</Text>
            <Field label="APPROVED EMAIL" placeholder="name@example.com" value={adminEmail} onChangeText={setAdminEmail} />
            {!!adminNotice && <Text style={styles.notice}>{adminNotice}</Text>}
            <ActionButton onPress={requestAdminSignIn}>{adminBusy ? 'SENDING…' : 'EMAIL ME A SIGN-IN LINK'}</ActionButton>
          </View>
        </View>
      );
    }
    return (
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Pressable style={styles.closeButton} onPress={() => { setModal(''); setNotice(''); }}><Text style={styles.closeText}>×</Text></Pressable>
          <Text style={styles.sectionKicker}>WELCOME BACK</Text><Text style={styles.modalTitle}>Sign in to play.</Text>
          <Text style={styles.pageDescription}>Player sign-in is a local preview only. No account is created or password stored.</Text>
          <Field label="EMAIL" placeholder="you@example.com" value={email} onChangeText={setEmail} />
          <Field label="PASSWORD" placeholder="Enter password" value={password} onChangeText={setPassword} secureTextEntry />
          {!!notice && <Text style={styles.notice}>{notice}</Text>}
          <ActionButton onPress={submitPlayerSignIn}>CONTINUE AS PLAYER</ActionButton>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      {renderHeader()}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.main}>
          {screen === 'home' && renderHome()}
          {screen === 'arcade' && renderArcade()}
          {screen === 'game' && renderGame()}
          {screen === 'library' && renderLibrary()}
          {screen === 'support' && renderSupport()}
          {screen === 'admin' && renderAdmin()}
          <View style={styles.footer}>
            <Text style={styles.footerBrand}>IBMOl ARCADE</Text>
            <Text style={styles.footerText}>Original games. Good play. Coming together.</Text>
            <Text style={styles.footerFine}>Preview build · Games, accounts, payments, ads, and updates require production services.</Text>
          </View>
        </View>
      </ScrollView>
      {renderTabs()}
      {renderModal()}
      {!!pendingRemoval && (
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.sectionKicker}>REMOVE ADMIN ACCESS</Text>
            <Text style={styles.modalTitle}>Remove this email?</Text>
            <Text style={styles.pageDescription}>{pendingRemoval} will no longer be allowed into the admin portal.</Text>
            <View style={styles.confirmActions}>
              <ActionButton secondary onPress={() => setPendingRemoval('')}>CANCEL</ActionButton>
              <ActionButton onPress={removeAdministrator}>REMOVE ACCESS</ActionButton>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#090c14' },
  scroll: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: 26 },
  main: { width: '100%', maxWidth: 1100, alignSelf: 'center', paddingHorizontal: 20 },
  header: { height: 68, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: '#202537', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0c101b' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#b8ff5c', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-7deg' }] },
  brandMarkText: { color: '#101510', fontSize: 21, fontWeight: '900' },
  brandName: { color: '#f6f7fb', fontSize: 14, fontWeight: '900', letterSpacing: 1.1 },
  brandAccent: { color: '#b8ff5c' },
  brandCaption: { color: '#747d93', fontSize: 8, letterSpacing: 1.3, marginTop: 3 },
  profileButton: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingVertical: 7, paddingHorizontal: 10, borderRadius: 18, borderWidth: 1, borderColor: '#30374a' },
  profileIcon: { fontSize: 14, color: '#b8ff5c' },
  profileText: { color: '#dce0eb', fontSize: 11, fontWeight: '700', maxWidth: 90 },
  hero: { marginTop: 20, minHeight: 310, borderRadius: 24, paddingHorizontal: 24, paddingVertical: 28, backgroundColor: '#171d2d', borderWidth: 1, borderColor: '#2a334a', flexDirection: 'row', overflow: 'hidden', alignItems: 'center' },
  heroCopy: { flex: 1, zIndex: 1 },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 13 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#b8ff5c' },
  eyebrowText: { color: '#b8ff5c', fontSize: 9, fontWeight: '900', letterSpacing: 1.6 },
  heroTitle: { color: '#fff', fontSize: 46, lineHeight: 49, fontWeight: '900', letterSpacing: -2 },
  limeText: { color: '#b8ff5c' },
  heroDescription: { color: '#a6aec1', fontSize: 12, lineHeight: 19, maxWidth: 330, marginTop: 12, marginBottom: 20 },
  button: { backgroundColor: '#b8ff5c', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 17, alignSelf: 'flex-start', alignItems: 'center', justifyContent: 'center' },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#414a60' },
  buttonSmall: { paddingVertical: 10, paddingHorizontal: 13, borderRadius: 10 },
  buttonText: { color: '#101510', fontSize: 10, fontWeight: '900', letterSpacing: 0.6 },
  buttonTextSecondary: { color: '#e6eaf5' },
  buttonTextSmall: { fontSize: 9 },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  heroArt: { width: '42%', minWidth: 130, height: 240, alignItems: 'center', justifyContent: 'center' },
  orbit: { width: 174, height: 174, borderRadius: 90, borderWidth: 1, borderColor: '#b8ff5c55', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '18deg' }] },
  orbitCore: { width: 122, height: 122, borderRadius: 62, backgroundColor: '#b8ff5c', alignItems: 'center', justifyContent: 'center', shadowColor: '#b8ff5c', shadowOpacity: 0.45, shadowRadius: 26, elevation: 9 },
  orbitEmoji: { fontSize: 57 },
  heroBolt: { position: 'absolute', top: 9, right: 5, color: '#b8ff5c', fontSize: 32 },
  heroMiniLabel: { position: 'absolute', left: 0, bottom: 18, color: '#929bb0', fontSize: 8, fontWeight: '900', letterSpacing: 1.4, lineHeight: 12 },
  heroBadge: { position: 'absolute', top: 32, left: 4, borderRadius: 7, paddingVertical: 7, paddingHorizontal: 9, backgroundColor: '#262e42' },
  heroBadgeText: { color: '#dbe3c9', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 20, borderBottomWidth: 1, borderColor: '#202537' },
  stat: { flex: 1, alignItems: 'center', borderRightWidth: 1, borderColor: '#202537' },
  statNumber: { color: '#f5f7fd', fontSize: 18, fontWeight: '900', letterSpacing: 0.3 },
  statLabel: { color: '#727b91', fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  sectionHeader: { marginTop: 28, marginBottom: 14, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionKicker: { color: '#8e98af', fontSize: 9, letterSpacing: 1.6, fontWeight: '900', marginBottom: 6 },
  sectionTitle: { color: '#f5f6fc', fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  textLink: { color: '#b8ff5c', fontSize: 10, fontWeight: '800', paddingBottom: 3 },
  featuredCard: { flexDirection: 'row', backgroundColor: '#121725', borderWidth: 1, borderColor: '#252c40', borderRadius: 18, overflow: 'hidden', minHeight: 160, marginBottom: 20 },
  featuredArt: { width: '36%', minWidth: 104, backgroundColor: '#282a37', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  featuredEmoji: { fontSize: 56, zIndex: 1 },
  featuredSpark: { color: '#b8ff5c', fontSize: 30, position: 'absolute', top: 12, right: 14 },
  featuredOrb: { color: '#b8ff5c55', fontSize: 95, position: 'absolute', bottom: -42, left: -12 },
  featuredCopy: { flex: 1, padding: 15, alignItems: 'flex-start', justifyContent: 'center' },
  featuredTitle: { color: '#fff', fontSize: 20, fontWeight: '900', marginBottom: 4 },
  gameNote: { color: '#8f98ad', fontSize: 10, lineHeight: 16, marginBottom: 12 },
  gameGenre: { color: '#b8ff5c', fontSize: 8, fontWeight: '900', letterSpacing: 1.1, marginBottom: 8 },
  promoCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#292e43', borderRadius: 16, backgroundColor: '#141827', padding: 15, marginBottom: 16 },
  promoIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#29243b', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  promoEmoji: { fontSize: 23 },
  promoCopy: { flex: 1 },
  sponsoredTag: { color: '#bc9bff', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  promoTitle: { color: '#f5f6fb', fontSize: 13, fontWeight: '800', marginTop: 5 },
  promoDescription: { color: '#8e97ab', fontSize: 9, lineHeight: 14, marginTop: 4 },
  pageIntro: { paddingTop: 30 },
  pageTitle: { color: '#f5f7fd', fontSize: 32, lineHeight: 36, fontWeight: '900', letterSpacing: -1.1, marginBottom: 9 },
  pageDescription: { color: '#9aa3b6', fontSize: 11, lineHeight: 18, marginBottom: 17, maxWidth: 530 },
  fieldWrap: { marginBottom: 13 },
  fieldLabel: { color: '#8b95aa', fontSize: 8, fontWeight: '900', letterSpacing: 1.2, marginBottom: 7 },
  input: { color: '#f3f5fb', minHeight: 42, backgroundColor: '#131827', borderColor: '#2a3044', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 11 },
  messageInput: { minHeight: 98, paddingTop: 12, textAlignVertical: 'top' },
  filterRow: { gap: 7, paddingBottom: 18, paddingTop: 2 },
  filterPill: { borderRadius: 20, borderWidth: 1, borderColor: '#30364a', paddingVertical: 8, paddingHorizontal: 13 },
  filterSelected: { borderColor: '#b8ff5c', backgroundColor: '#b8ff5c' },
  filterText: { color: '#a7afc2', fontSize: 9, fontWeight: '800' },
  filterTextSelected: { color: '#11170d' },
  resultLabel: { color: '#8a94aa', fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 11 },
  gameGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 11, marginBottom: 14 },
  gameCard: { width: '48.5%', minHeight: 174, padding: 9, borderWidth: 1, borderColor: '#252c40', backgroundColor: '#121725', borderRadius: 14 },
  gameCardCompact: { minHeight: 165 },
  cardPressed: { opacity: 0.7 },
  gameArt: { height: 83, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginBottom: 8, overflow: 'hidden' },
  gameIcon: { fontSize: 31 },
  gameGenre: { color: '#8c96aa', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  gameTitle: { color: '#f1f3fa', fontSize: 11, fontWeight: '900', marginBottom: 3 },
  gameNote: { color: '#848da2', fontSize: 8, lineHeight: 12, marginBottom: 6 },
  cardBottom: { marginTop: 'auto', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  freeTag: { color: '#b8ff5c', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  cardAction: { color: '#b8ff5c', fontSize: 10, fontWeight: '900' },
  lockedAction: { color: '#bf9cff' },
  playScreen: { paddingTop: 22, minHeight: 570 },
  backLink: { color: '#b8ff5c', fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 22 },
  playHeader: { alignItems: 'center' },
  scoreboard: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 20, paddingVertical: 14, paddingHorizontal: 19, borderRadius: 14, backgroundColor: '#141a29', borderWidth: 1, borderColor: '#272f43' },
  scoreLabel: { color: '#8993a9', fontSize: 8, fontWeight: '900', letterSpacing: 1.2 },
  scoreNumber: { color: '#b8ff5c', fontSize: 26, fontWeight: '900', marginTop: 3 },
  timerWrap: { alignItems: 'flex-end' },
  timerNumber: { color: '#f5f6fb', fontSize: 26, fontWeight: '900', marginTop: 3 },
  arena: { height: 320, borderRadius: 19, backgroundColor: '#141a29', borderWidth: 1, borderColor: '#293147', overflow: 'hidden', position: 'relative' },
  raceArena: { backgroundColor: '#111b23' },
  survivalArena: { backgroundColor: '#15221d' },
  sceneSky: { flex: 1, overflow: 'hidden', backgroundColor: '#131b2b' },
  sceneTitle: { position: 'absolute', zIndex: 2, top: 12, left: 13, color: '#d9e3f2', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  sceneHorizon: { position: 'absolute', top: 49, left: 0, right: 0, height: 2, backgroundColor: '#b8ff5c88' },
  sceneRoad: { position: 'absolute', top: 50, bottom: 0, left: '12%', right: '12%', flexDirection: 'row', backgroundColor: '#20283a', borderTopWidth: 2, borderTopColor: '#526077', overflow: 'hidden', transform: [{ perspective: 320 }, { rotateX: '8deg' }] },
  sceneLane: { flex: 1, borderLeftWidth: 1, borderColor: '#ffffff14', alignItems: 'center' },
  laneDivider: { height: '100%', width: 1, borderStyle: 'dashed', borderLeftWidth: 2, borderColor: '#ffffff55' },
  incomingHazard: { position: 'absolute', zIndex: 2, width: 36, height: 36, marginLeft: -18, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0d1320cc', borderWidth: 1, borderColor: '#b8ff5c66' },
  hazardIcon: { fontSize: 20 },
  playerSprite: { position: 'absolute', zIndex: 3, bottom: 17, width: 38, height: 42, marginLeft: -19, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#b8ff5c22', borderWidth: 1, borderColor: '#b8ff5c99' },
  playerIcon: { fontSize: 25 },
  sceneStatus: { position: 'absolute', bottom: 10, alignSelf: 'center', color: '#b8ff5c', fontSize: 8, fontWeight: '900', letterSpacing: 1.1, textShadowColor: '#000', textShadowRadius: 4 },
  gameOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: '#080c14bb' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 10 },
  steeringControls: { flex: 1, flexDirection: 'row', gap: 9 },
  controlButton: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, borderRadius: 14, backgroundColor: '#1a2030', borderWidth: 1, borderColor: '#394157' },
  controlArrow: { color: '#f2f5fc', fontSize: 20, fontWeight: '900' },
  controlCaption: { color: '#c4cbda', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  actionButton: { width: 91, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#b8ff5c', borderWidth: 1, borderColor: '#d0ff97' },
  actionIcon: { color: '#15200a', fontSize: 17, fontWeight: '900' },
  actionLabel: { color: '#1b260f', fontSize: 8, fontWeight: '900', letterSpacing: 1, marginTop: 2 },
  livesWrap: { alignItems: 'flex-end' },
  livesNumber: { color: '#ffac72', fontSize: 13, fontWeight: '900', marginTop: 7 },
  gameOver: { alignItems: 'center', padding: 20 },
  gameOverIcon: { fontSize: 39, marginBottom: 10 },
  gameOverTitle: { color: '#f5f7fd', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  gameOverCopy: { color: '#9ba4b8', fontSize: 10, lineHeight: 17, textAlign: 'center', marginTop: 8, marginBottom: 16 },
  disclaimer: { color: '#69738a', fontSize: 9, lineHeight: 15, textAlign: 'center', marginTop: 14, marginBottom: 12 },
  emptyState: { minHeight: 220, alignItems: 'center', justifyContent: 'center', backgroundColor: '#131827', borderWidth: 1, borderColor: '#272f43', borderRadius: 16, padding: 20, marginTop: 12 },
  emptyIcon: { fontSize: 33, marginBottom: 10 },
  emptyTitle: { color: '#f4f6fc', fontSize: 17, fontWeight: '900', marginBottom: 7, textAlign: 'center' },
  supportCard: { padding: 16, backgroundColor: '#131827', borderWidth: 1, borderColor: '#272f43', borderRadius: 16, marginTop: 4 },
  supportTitle: { color: '#f4f6fc', fontSize: 15, fontWeight: '900', marginBottom: 15 },
  adminPanel: { padding: 16, marginTop: 8, marginBottom: 16, backgroundColor: '#131827', borderWidth: 1, borderColor: '#272f43', borderRadius: 16 },
  revenueGrid: { flexDirection: 'row', gap: 9, marginBottom: 12 },
  revenueCard: { flex: 1, minHeight: 93, padding: 11, borderRadius: 12, backgroundColor: '#1a2030', borderWidth: 1, borderColor: '#30384e' },
  revenueLabel: { color: '#929bb0', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  revenueValue: { color: '#f1f3fa', fontSize: 13, fontWeight: '900', marginTop: 10 },
  revenueCaption: { color: '#8e97ab', fontSize: 9, lineHeight: 14, marginTop: 5 },
  payoutNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 12, backgroundColor: '#22263a', borderWidth: 1, borderColor: '#3a3b54' },
  payoutIcon: { color: '#b8ff5c', fontSize: 20, fontWeight: '900' },
  payoutCopy: { flex: 1 },
  adminList: { marginTop: 17, borderTopWidth: 1, borderColor: '#2a3044' },
  adminRow: { minHeight: 55, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderBottomWidth: 1, borderColor: '#2a3044', paddingVertical: 9 },
  adminIdentity: { flex: 1 },
  adminEntryEmail: { color: '#e8ebf3', fontSize: 10, fontWeight: '800' },
  adminEntryRole: { color: '#8d97ad', fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  removeButton: { borderWidth: 1, borderColor: '#714b58', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10 },
  removeButtonText: { color: '#ff9b9b', fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  confirmActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  notice: { color: '#f3c97a', fontSize: 10, lineHeight: 15, marginBottom: 10 },
  footer: { borderTopWidth: 1, borderColor: '#202537', paddingTop: 19, marginTop: 20, alignItems: 'center' },
  footerBrand: { color: '#b8ff5c', fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  footerText: { color: '#929bb0', fontSize: 10, marginTop: 7 },
  footerFine: { color: '#5f687d', fontSize: 8, textAlign: 'center', lineHeight: 12, marginTop: 9, maxWidth: 320 },
  tabBar: { height: 62, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#0d111d', borderTopWidth: 1, borderColor: '#202537', paddingHorizontal: 5 },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabIcon: { color: '#737d92', fontSize: 17, fontWeight: '800' },
  tabLabel: { color: '#737d92', fontSize: 8, fontWeight: '800' },
  tabActive: { color: '#b8ff5c' },
  modalBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#05070dcc', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 420, padding: 22, borderRadius: 19, borderWidth: 1, borderColor: '#30374d', backgroundColor: '#111625' },
  closeButton: { position: 'absolute', top: 12, right: 14, zIndex: 1, width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#929bb0', fontSize: 25 },
  modalTitle: { color: '#f4f6fc', fontSize: 25, fontWeight: '900', marginBottom: 8 },
  adminLink: { paddingTop: 16, alignItems: 'center' },
  adminLinkText: { color: '#929bb0', fontSize: 9 },
});
