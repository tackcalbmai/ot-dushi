import {createAuthClient} from '@neondatabase/auth';
const base='https://ep-dry-base-bh704zzq.neonauth.c-10.eu-central-1.aws.neon.tech/nosirds/auth';
window.identitySDK={client:()=>createAuthClient(base)};
