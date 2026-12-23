import {createAuthClient} from '@neondatabase/auth';
import {startAuthentication,startRegistration} from '@simplewebauthn/browser';
const base='https://ep-dry-base-bh704zzq.neonauth.c-10.eu-central-1.aws.neon.tech/nosirds/auth';
window.identitySDK={startAuthentication,startRegistration,client:()=>createAuthClient(base)};
