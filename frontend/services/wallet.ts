'use client';

import {
  isConnected,
  getPublicKey,
  signBlob,
  requestAccess,
} from '@stellar/freighter-api';

export async function connectFreighter(): Promise<string> {
  const connected = await isConnected();
  if (!connected) {
    const access = await requestAccess();
    if (!access) throw new Error('Freighter access denied');
    return access;
  }

  const address = await getPublicKey();
  if (!address) throw new Error('No wallet address found');
  return address;
}

export async function signAuthMessage(message: string): Promise<string> {
  const signed = await signBlob(message);
  if (!signed) throw new Error('Failed to sign message');
  return signed;
}

export async function isFreighterAvailable(): Promise<boolean> {
  try {
    return await isConnected();
  } catch {
    return false;
  }
}
