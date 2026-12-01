// Copyright (c) 2026 Nida Akın. All rights reserved.
// Developed by PaperAxis · paperaxis.com

/**
 * Mağaza ve paylaşım eylemleri ile Android geri tuşunda çıkış onayı.
 * iOS için App Store kimliği henüz yok: "Değerlendir" yalnızca Android'de gösterilir,
 * paylaşımda iOS kullanıcısına web sitesi bağlantısı gider.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, Linking, Platform, Share } from 'react-native';
import { confirm } from '@/components/ui';
import { SITE_URL } from './config';

const PACKAGE = 'com.nidaakin.app';
const PLAY_URL = `https://play.google.com/store/apps/details?id=${PACKAGE}`;

export const canRateApp = Platform.OS === 'android';

export async function rateApp() {
  try {
    await Linking.openURL(`market://details?id=${PACKAGE}`);
  } catch {
    await Linking.openURL(PLAY_URL).catch(() => {});
  }
}

export async function shareApp() {
  const url = Platform.OS === 'android' ? PLAY_URL : SITE_URL;
  await Share.share({ message: `Nida Akın uygulamasıyla beslenme listene, tariflere ve randevularına tek yerden ulaşabilirsin: ${url}` }).catch(() => {});
}

/** Ana sekmede geri tuşuna basılınca uygulamayı kapatmadan önce sorar (yalnızca Android) */
export function useConfirmExitOnBack() {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        void confirm({ title: 'Uygulamadan çıkılsın mı?', confirmText: 'Çık' }).then((ok) => {
          if (ok) BackHandler.exitApp();
        });
        return true;
      });
      return () => sub.remove();
    }, []),
  );
}
