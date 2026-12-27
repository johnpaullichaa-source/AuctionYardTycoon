// PARTS DATABASE: components, part grades, faults, diagnostic tests, upgrades, custom parts
// id: [name, group, OEM price, repair hrs, replace hrs, value impact, workshop need, rebuildable, universal fit, view]
const C={
engine:['Engine','Engine',6000,8,18,.40,'engineroom',1,0,'engine'],
head:['Cylinder head','Engine',1700,6,9,.18,'',1,0,'engine'],
pistons:['Pistons','Engine',1500,9,14,.15,'engineroom',0,0,'engine'],
crank:['Crankshaft','Engine',1800,10,16,.15,'engineroom',0,0,'engine'],
timing:['Timing belt / chain','Engine',700,3,6,.09,'',0,0,'engine'],
turbo:['Turbocharger','Engine',2400,4,6,.14,'',1,0,'engine'],
radiator:['Radiator','Cooling & fuel',480,1,2,.05,'',0,0,'engine'],
cooling:['Cooling system','Cooling & fuel',420,1.5,3,.07,'',0,0,'engine'],
fuel:['Fuel system','Cooling & fuel',750,2,4,.06,'',0,0,'engine'],
alternator:['Alternator','Electrical',420,1,1.5,.03,'',1,0,'engine'],
battery:['Battery','Electrical',220,.5,.5,.015,'',0,1,'engine'],
starter:['Starter motor','Electrical',380,1,1.5,.03,'',1,0,'engine'],
elec:['Electrical system','Electrical',1200,4,8,.10,'',0,0,'engine'],
lights:['Lights','Electrical',600,1,1.5,.04,'',0,0,'front'],
trans:['Transmission','Driveline',3600,8,10,.24,'hoist',1,0,'under'],
clutch:['Clutch','Driveline',900,4,6,.07,'hoist',0,0,'under'],
diff:['Differential','Driveline',1400,4,5,.07,'hoist',1,0,'under'],
driveshaft:['Driveshaft','Driveline',700,2,3,.04,'',0,0,'under'],
susp:['Suspension','Chassis',1100,3,5,.08,'',0,0,'under'],
shocks:['Shock absorbers','Chassis',900,2,4,.06,'',0,0,'under'],
brakes:['Brakes','Chassis',800,1.5,3,.08,'',0,0,'side'],
steering:['Steering','Chassis',850,2,4,.06,'',0,0,'under'],
tyres:['Tyres','Chassis',800,.5,1,.05,'',0,1,'side'],
wheels:['Wheels','Chassis',1100,1.5,1,.05,'',0,0,'side'],
exhaust:['Exhaust','Chassis',950,1.5,2,.04,'',0,0,'under'],
panels:['Body panels','Body & trim',2800,9,14,.26,'',0,0,'threeq'],
paint:['Paintwork','Body & trim',3200,7,20,.20,'paintbooth',0,1,'threeq'],
glass:['Glass','Body & trim',450,1,2,.04,'',0,0,'front'],
interior:['Interior','Body & trim',1800,5,8,.11,'',0,0,'interior']};
export const COMPS=Object.fromEntries(Object.entries(C).map(([id,a])=>[id,{id,name:a[0],group:a[1],oem:a[2],hRep:a[3],hNew:a[4],d:a[5],need:a[6],rebuild:!!a[7],uni:!!a[8],view:a[9]}]));
export const COMP_IDS=Object.keys(COMPS), GROUPS=[...new Set(COMP_IDS.map(c=>COMPS[c].group))];
export const EXTERNAL=['panels','paint','glass','lights','tyres','wheels','interior'];
export const GRADES={
kit:{name:'Repair kit',mult:.12,eta:0,q:0,note:'Patches the existing part'},
rebuild:{name:'Rebuild kit',mult:.5,eta:1,q:94,note:'Strip and rebuild'},
used:{name:'Second-hand',mult:.1875,eta:1,q:62,note:'Cheap, already worn'},
after:{name:'Aftermarket',mult:.5,eta:1,q:84,note:'Good value'},
standard:{name:'Standard',mult:.7,eta:0,q:90,note:'In stock at the counter'},
oem:{name:'Genuine OEM',mult:1,eta:3,q:100,note:'Best for collectors'},
perf:{name:'High performance',mult:1.4583,eta:4,q:100,note:'Adds value to performance cars'}};
export const REPLACE_GRADES=['used','after','standard','oem','perf'];
export const JOBTXT={engine:'Head gasket set and engine reseal',head:'Head gasket and valve grind',pistons:'New rings and hone',crank:'Bearings and polish',timing:'Tensioner and adjust',turbo:'Seal and bearing kit',paint:'Cut, polish and touch-up',panels:'Beat, fill and rust treat',interior:'Deep clean and retrim',glass:'Chip repair and seals',lights:'Lens restore and bulbs',tyres:'Plug and balance',wheels:'Kerb rash repair'};
// faults: [name, {component: condition cap}, weight, applies(m)]
export const FAULTS={
headgasket:['Blown head gasket',{head:12,cooling:38,engine:45},10],
trans:['Worn transmission',{trans:18,clutch:35},9],
engine:['Engine damage: worn rings and bearings',{engine:22,pistons:15,crank:35},7],
rust:['Structural rust',{panels:26,paint:35},9],
elec:['Electrical faults',{elec:18,alternator:40,battery:30},9],
susp:['Suspension damage',{susp:18,shocks:25,steering:40},8],
accident:['Poorly repaired accident damage',{panels:22,paint:40,susp:45,steering:45},7],
turbo:['Turbo failure',{turbo:8,exhaust:45},9],
cooling:['Cooling system failure',{radiator:12,cooling:15},9],
diff:['Whining differential',{diff:20,driveshaft:40},6],
fuel:['Failing fuel pump and injectors',{fuel:15},6]};
export const TESTS=[
{id:'scan',name:'Electronic scan',icon:'scan',cost:60,comps:['elec','alternator','battery','starter','fuel','lights'],view:'engine',txt:'Reads fault codes and charging voltage.'},
{id:'comp',name:'Compression and leak-down',cost:140,comps:['engine','head','pistons','crank','timing','turbo'],view:'engine',txt:'Finds worn rings, bent valves and tired turbos.'},
{id:'press',name:'Cooling pressure test',cost:50,comps:['radiator','cooling'],view:'engine',txt:'Pressurises the system and looks for leaks.'},
{id:'road',name:'Road test',cost:40,comps:['trans','clutch','diff','driveshaft','steering','brakes'],view:'side',txt:'Listens for whine, slip and shudder.'},
{id:'hoist',name:'Underbody check',cost:80,comps:['susp','shocks','exhaust','tyres','wheels','diff'],view:'under',txt:'Bushes, shocks and exhaust from below.'},
{id:'gauge',name:'Paint depth and body gauge',cost:70,comps:['panels','paint','glass','interior'],view:'threeq',txt:'Finds filler, rust and old crash repairs.'}];
export const EASY_UPS=['scanner','guide','storage','mechanic'];
export const UPGRADES=[
{id:'tools',easy:1,name:'Better tools',max:3,cost:[8e3,3e4,12e4],txt:'Every repair costs 10% less per level.'},
{id:'scanner',easy:1,name:'Engine diagnostic scanner',max:1,cost:[7500],rep:3,txt:'Scan a car for engine and mechanical problems before you bid. Free to use.'},
{id:'mechanic',easy:1,name:'Hire a mechanic',max:1,cost:[12e3],rep:5,txt:'Fixes the cars in your yard while you are out bidding, and repairs cost 10% less. Wages are $80 a day.'},
{id:'guide',easy:1,name:'Price guide',max:1,cost:[1e4],rep:4,txt:'Shows which cars are a good buy and the most to bid on each one.'},
{id:'scout',easy:1,name:'Your own scout',max:1,cost:[15e3],txt:'Check any car for hidden faults for free before you bid.'},
{id:'workshop',name:'Larger workshop',max:3,cost:[18e3,65e3,24e4],txt:'Lifts property value and adds a staff position per level. Daily rent rises $45.'},
{id:'storage',name:'Vehicle storage',max:4,cost:[8e3,22e3,7e4,2e5],txt:'Four more parking spots per level.'},
{id:'bays',name:'Mechanic bays',max:4,cost:[14e3,38e3,95e3,22e4],txt:'Work on one more vehicle at a time.'},
{id:'diag',name:'Diagnostic equipment',max:3,cost:[6e3,2e4,65e3],txt:'Tests cost 30% less per level. Pre-auction inspections find more.'},
{id:'hoist',name:'Vehicle hoist',max:1,cost:[9500],txt:'Do your own transmission, clutch and diff work.'},
{id:'paintbooth',name:'Paint booth',max:1,cost:[28e3],txt:'Spray full resprays in-house.'},
{id:'engineroom',name:'Engine rebuilding room',max:1,cost:[34e3],txt:'Rebuild engines, pistons and cranks in-house.'},
{id:'staff',name:'Staff facilities',max:4,cost:[7e3,18e3,45e3,11e4],txt:'Hire one more mechanic per level.'},
{id:'resto',name:'Restoration studio',max:1,cost:[18e4],rep:5,txt:'Finished restorations on rare vehicles sell for 8% more.'}];
export const LIMITS=[4e4,15e4,6e5,1e12]; // the old shop upgrade, still honoured in saves that bought it
export const LEVEL_LIMITS=[4e4,6e4,9e4,15e4,25e4,4e5,6e5,1e6,2e6,1e12]; // bidding limit for levels 1 to 10
export const CUSTOM={
wheels:[['stock','Factory',0],['five','Five spoke',.9],['mesh','Mesh',1.2],['ten','Ten spoke',1],['turbine','Turbine',1.1],['deep','Deep dish',1.4],['steel','Steelies',.25]],
rim:[['#b9bfc5','Silver',0],['#0d0e10','Gloss black',.2],['#4a4e54','Gunmetal',.2],['#8a6a35','Bronze',.25],['#e6e8ea','White',.2]],
tyres:[['road','Road',0],['semi','Semi-slick',.6],['at','All-terrain',.5]],
susp:[['0','Factory height',0],['-1','Sports springs',.5],['-2','Coilovers, low',1.1],['1','Lift kit',.9]],
kit:[['none','No kit',0],['street','Street kit',1],['wide','Wide track kit',2.2]],
spoiler:[['none','None',0],['lip','Lip spoiler',.35],['duck','Ducktail',.55],['wing','GT wing',1.1]],
exhaust:[['stock','Factory',0],['cat','Cat-back',.8],['race','Twin race pipes',1.3]],
engine:[['0','Factory tune',0],['1','Stage 1 tune',1.2],['2','Stage 2 build',3.4],['3','Stage 3 race build',7]],
interior:[['stock','Factory trim',0],['leather','Leather retrim',1.6],['race','Bucket seats',1.8]]};
export const CUSTOM_NAMES={wheels:'Wheels',rim:'Wheel colour',tyres:'Tyres',susp:'Suspension height',kit:'Body kit',spoiler:'Spoiler',exhaust:'Exhaust',engine:'Engine upgrade',interior:'Interior'};
