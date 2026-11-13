import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=fileURLToPath(new URL('..', import.meta.url)).replaceAll('\\', '/').replace(/\/$/, '');
const req=createRequire(root+'/app/package.json');
const {createServer}=await import(pathToFileURL(req.resolve('vite')));
const server=await createServer({root:root+'/app',server:{middlewareMode:true},appType:'custom'});
let count=0;
const check=(name,fn)=>{fn();count++;console.log('PASS '+name)};
try {
 const geo=await server.ssrLoadModule('/src/utils/geo.ts');
 const history=await server.ssrLoadModule('/src/utils/walkHistory.ts');
 const mock=await server.ssrLoadModule('/src/utils/mockWalk.ts');
 check('GPS route accepts realistic mock movement',()=>{const a=mock.MOCK_WALK_ROUTE[0],b=mock.MOCK_WALK_ROUTE[1];assert(geo.shouldAccumulateDistance(geo.haversineKm(a.lat,a.lng,b.lat,b.lng),mock.MOCK_WALK_INTERVAL_MS,10))});
 check('GPS rejects inaccurate and implausible movement',()=>{assert(!geo.shouldAccumulateDistance(.01,2000,100));assert(!geo.shouldAccumulateDistance(10,1000,10))});
 check('Saved duration and average speed use elapsed time',()=>{const seconds=history.getWalkDurationSeconds({startAt:'2026-11-13T17:00:00.000',endAt:'2026-11-13T17:20:00.000'});assert.equal(seconds,1200);assert.equal(geo.calcAverageSpeedKmh(1,seconds),3)});
 check('Summary preserves backend totals and converts meters to km',()=>{const out=history.toDailyWalkSummary({walkDate:'2026-11-13',walkCount:2,totalDistanceMeters:1500,totalDurationSeconds:1200,averageSpeedKmh:4.5,estimatedCaloriesKcal:null});assert.equal(out.totalDistance,1.5);assert.equal(out.walkCount,2);assert.equal(out.totalCalories,null)});
 check('Local year boundary and backend start time remain unchanged',()=>{assert.equal(history.toLocalDateKey(2027,1,1),'2027-01-01');assert.equal(history.formatWalkStartTime('2026-11-13T17:30:00'),'오후 05:30')});
 check('Unknown AI levels are not invented',()=>{assert.equal(history.getWalkLevelDisplay('UNKNOWN'),null);assert(history.getWalkLevelDisplay('GOOD'))});
 const css=fs.readFileSync(root+'/app/dist/assets/'+fs.readdirSync(root+'/app/dist/assets').find(x=>x.endsWith('.css')),'utf8');
 check('SCSS modifiers replace TS styles and inline UI declarations',()=>{
  for(const name of ['WalkHistoryScreen','WalkResultScreen'])assert(!fs.existsSync(root+'/app/src/styles/screens/'+name+'.styles.ts'));
  for(let i=0;i<=88;i++)assert(css.includes('.walk-history-screen__walk-bar--height-'+i));
  for(const level of ['VERY_LOW','LOW','GOOD','HIGH','VERY_HIGH'])for(const prefix of ['walk-history-screen__walk-bar','walk-history-screen__walk-level-badge','walk-result-screen__evaluation-level'])assert(css.includes('.'+prefix+'--'+level));
  for(let i=0;i<6;i++)for(const prefix of ['walk-history-screen__route-swatch','map-view__route-number'])assert(css.includes('.'+prefix+'--color-'+i));
  const stat=fs.readFileSync(root+'/app/src/components/common/StatCard.tsx','utf8');assert(!/style=\{\[|style=\{\{/.test(stat));
  for(const name of ['WalkHistoryScreen','WalkResultScreen','WalkScreen']){
   const source=fs.readFileSync(root+'/app/src/screens/'+name+'.tsx','utf8');assert(!/style=\{\[|style=\{\{/.test(source));assert(!/styles\./.test(source));
  }
 });
 console.log('TOTAL '+count+' checks passed; no live API or map SDK success is asserted.');
} finally {await server.close()}
