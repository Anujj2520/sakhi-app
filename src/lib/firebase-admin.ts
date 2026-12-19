import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : process.env['FIREBASE_SERVICE_ACCOUNT_JSON']
      ? initializeApp({
          credential: cert(JSON.parse(process.env['FIREBASE_SERVICE_ACCOUNT_JSON'])),
          projectId: firebaseConfig.projectId,
        })
      : initializeApp({
          projectId: firebaseConfig.projectId,
        });

export const adminAuth = getAuth(adminApp);
