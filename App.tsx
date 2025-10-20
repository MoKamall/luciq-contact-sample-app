/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import type {PropsWithChildren} from 'react';
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  TouchableOpacity,
} from 'react-native';

import {Colors, Header} from 'react-native/Libraries/NewAppScreen';
import WebView from 'react-native-webview';
import {
  WebViewErrorEvent,
  WebViewNavigationEvent,
} from 'react-native-webview/lib/WebViewTypes';
import {AttachmentProcessor} from './src/native-modules';
import {useCheckVersion} from './useCheckVersion';
import Instabug, {InvocationEvent, LogLevel} from 'instabug-reactnative';

type SectionProps = PropsWithChildren<{
  title: string;
}>;

function Section({children, title}: SectionProps): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <View style={styles.sectionContainer}>
      <Text
        style={[
          styles.sectionTitle,
          {
            color: isDarkMode ? Colors.white : Colors.black,
          },
        ]}>
        {title}
      </Text>
      <Text
        style={[
          styles.sectionDescription,
          {
            color: isDarkMode ? Colors.light : Colors.dark,
          },
        ]}>
        {children}
      </Text>
    </View>
  );
}

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const {version} = useCheckVersion();

  React.useEffect(() => {
    // Initialize Instabug
    // Note: Replace with actual Instabug initialization
    // Instabug.start('YOUR_APP_TOKEN', [Instabug.invocationEvent.shake]);
    Instabug.init({
      token: 'deb1910a7342814af4e4c9210c786f35',
      invocationEvents: [InvocationEvent.floatingButton],
      debugLogsLevel: LogLevel.verbose,
    });
  }, []);

  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };

  const handleLoad = (e: WebViewErrorEvent | WebViewNavigationEvent) => {
    // @ts-ignore
    const {target: nativeTag} = e.nativeEvent;
    console.log('nativeTag:', nativeTag, typeof AttachmentProcessor);
    if (AttachmentProcessor) {
      AttachmentProcessor.process(nativeTag);
    }
  };

  const handleCheckUpdate = () => {
    version.onCheckVersion();
    // Note: The onCheckVersion function doesn't return a boolean in the current implementation
    // It handles the update flow internally
  };

  const handleRollback = () => {
    version.rollBack();
  };

  const handleSwitchBundle = () => {
    version.switchToNewBundle();
  };

  return (
    <SafeAreaView style={backgroundStyle}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundStyle.backgroundColor}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={backgroundStyle}>
        <Header />
        <View
          style={{
            backgroundColor: isDarkMode ? Colors.black : Colors.white,
            padding: 20,
          }}>
          <Text
            style={[
              styles.welcomeText,
              {color: isDarkMode ? Colors.white : Colors.black},
            ]}>
            Welcome to React Native
          </Text>
          <Text
            style={[
              styles.versionText,
              {color: isDarkMode ? Colors.light : Colors.dark},
            ]}>
            Version: {version.state.version}
          </Text>
          <Text
            style={[
              styles.progressText,
              {color: isDarkMode ? Colors.light : Colors.dark},
            ]}>
            Update Progress: {version.state.progress.toFixed(1)}%
          </Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleCheckUpdate}>
              <Text style={styles.buttonText}>Check for Updates</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.rollbackButton]}
              onPress={handleRollback}>
              <Text style={styles.buttonText}>Rollback</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.switchButton]}
              onPress={handleSwitchBundle}>
              <Text style={styles.buttonText}>Switch Bundle</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View
          style={{
            backgroundColor: isDarkMode ? Colors.black : Colors.white,
          }}>
          <WebView
            style={{
              // infinite height
              height: Dimensions.get('window').height,
              flex: 1,
            }}
            source={{
              uri: 'https://www.craftz.dog/',
            }}
            onLoad={handleLoad}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
  },
  sectionDescription: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '400',
  },
  highlight: {
    fontWeight: '700',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  versionText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 5,
  },
  progressText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 20,
    gap: 8,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 120,
  },
  rollbackButton: {
    backgroundColor: '#FF3B30',
  },
  instabugButton: {
    backgroundColor: '#34C759',
  },
  switchButton: {
    backgroundColor: '#FF9500',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default App;
