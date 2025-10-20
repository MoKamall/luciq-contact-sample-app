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
  Alert,
} from 'react-native';

import {
  Colors,
  DebugInstructions,
  Header,
  LearnMoreLinks,
  ReloadInstructions,
} from 'react-native/Libraries/NewAppScreen';
import WebView from 'react-native-webview';
import {
  WebViewErrorEvent,
  WebViewNavigationEvent,
} from 'react-native-webview/lib/WebViewTypes';
import {AttachmentProcessor} from './src/native-modules';
import {useCheckVersion} from './useCheckVersion';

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
    const hasUpdate = version.onCheckVersion();
    if (!hasUpdate) {
      Alert.alert('No Update', 'You are running the latest version!');
    }
  };

  const handleRollback = () => {
    version.rollBack();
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
            Welcome to Contact!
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
    justifyContent: 'space-around',
    marginBottom: 20,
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
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default App;
