import hotUpdate from 'react-native-ota-hot-update';
import {Alert, LayoutAnimation, Platform, UIManager} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import React, {useEffect} from 'react';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const newIosUrl = 'http://localhost:3000/update-ios.json';
const apiVersion = newIosUrl; // iOS only

export const useCheckVersion = () => {
  const [progress, setProgress] = React.useState(0);
  const [version, setVersion] = React.useState('0');

  const versionParts = version.split('.');

  useEffect(() => {
    hotUpdate.getCurrentVersion().then(data => {
      setVersion(`${data}`);
    });
  }, []);

  const startUpdate = async (url: string, version: number) => {
    console.log('Starting OTA update:', url, version);
    hotUpdate.downloadBundleUri(ReactNativeBlobUtil, url, version, {
      updateSuccess: async () => {
        console.log('Update successful - restarting app to apply new bundle');
        // Force restart to apply the new bundle
        hotUpdate.resetApp();
      },
      progress(received: string, total: string) {
        const percent = (+received / +total) * 100;
        console.log('Download progress:', percent + '%');
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setProgress(percent);
      },
      restartAfterInstall: true,
    });
  };

  const onCheckVersion = () => {
    console.log('onCheckVersion', apiVersion);
    fetch(apiVersion).then(async data => {
      const result = await data.json();
      console.log('result', result);
      const currentVersion = Number.parseInt(versionParts[0]);
      const currentVersionName = Number.parseInt(versionParts[1]);
      console.log('currentVersion', currentVersion);
      console.log('currentVersionName', currentVersionName);
      // target version
      const resultVersion = Number.parseInt(
        result.version.toString().split('.')[0],
      );
      const resultVersionName = Number.parseInt(result.versionName.toString());
      console.log('resultVersion', resultVersion);
      console.log('resultVersionName', resultVersionName);

      const downloadUrl = result?.downloadIosUrl; // iOS only
      console.log('downloadUrl', downloadUrl);

      // Check if version has increased
      const isVersionUpdate = resultVersion > currentVersion;

      // Check if  version Name  has increased
      const isVersionNameUpdate = resultVersionName > currentVersionName;

      console.log('isVersionUpdate', isVersionUpdate);
      console.log('isVersionNameUpdate', isVersionNameUpdate);
      // Start update if version or version Name update is detected
      if (isVersionUpdate || isVersionNameUpdate) {
        startUpdate(downloadUrl, result.version.toString());
        return true;
      }
      return false;
    });
  };

  const rollBack = () => {
    void hotUpdate.rollbackToPreviousBundle().then(rs => {
      if (rs) {
        Alert.alert('Rollback success', 'Restart to apply', [
          {
            text: 'Ok',
            onPress: () => hotUpdate.resetApp(),
            style: 'cancel',
          },
        ]);
      } else {
        Alert.alert('Oops', 'No bundle to rollback', [
          {
            text: 'cancel',
            onPress: () => {},
            style: 'cancel',
          },
        ]);
      }
    });
  };

  const setMeta = (data: any) => {
    hotUpdate.setUpdateMetadata(data);
  };
  const getMeta = async () => {
    return hotUpdate.getUpdateMetadata();
  };

  const switchToNewBundle = async () => {
    try {
      console.log('Attempting to restart app to apply new bundle');
      // Simply restart the app - the OTA library should automatically use the new bundle
      hotUpdate.resetApp();
    } catch (error) {
      console.log('Error restarting app:', error);
    }
  };

  return {
    version: {
      getMeta,
      setMeta,
      onCheckVersion,
      rollBack,
      switchToNewBundle,
      state: {
        progress,
        version,
      },
    },
  };
};
