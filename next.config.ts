import type {NextConfig} from 'next';
const config:NextConfig={
 agentRules:false,
 experimental:{agentUpgrade:false},
 async rewrites(){
  return {beforeFiles:[{source:'/models/bodyparts3d/:file([^/]+\\.glb)',destination:'/api/models/:file'}]};
 },
};
export default config;
