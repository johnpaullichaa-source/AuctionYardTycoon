// VEHICLE DATABASE
// Real-world names, years and specs are listing text only. Body shapes are original (see car3d.js).
// id|make|model|from|to|engine|kW|cyl|turbo|gearbox|drive|body|class|value AUD|typical km (000)|rarity 0-5|market tags|parts platform
export const CLASSES={1:'Budget vehicles',2:'Everyday Australian cars',3:'Japanese performance',4:'Australian muscle',5:'European luxury',6:'German performance',7:'British sports',8:'Italian supercars',9:'Rare collector vehicles',10:'Commercial trucks'};
const RAW=`
vt|Holden|Commodore VT|1997|2000|3.8L V6|147|6|0|a|RWD|sedan|1|6500|230|0|budget,muscle|vt-vz
vx|Holden|Commodore VX SS|2000|2002|5.7L V8|225|8|0|m|RWD|sedan|2|16500|210|1|muscle|vt-vz
vy|Holden|Commodore VY|2002|2004|3.8L V6|152|6|0|a|RWD|sedan|1|7800|215|0|budget,muscle|vt-vz
ve|Holden|Commodore VE SS|2006|2013|6.0L V8|270|8|0|m|RWD|sedan|2|21500|170|0|muscle|ve-vf
ve6|Holden|Commodore VE Omega|2006|2013|3.0L V6|190|6|0|a|RWD|sedan|2|9800|190|0|budget|ve-vf
vf|Holden|Commodore VF SS-V|2013|2017|6.2L V8|304|8|0|m|RWD|sedan|4|52000|95|2|muscle|ve-vf
monaro|Holden|Monaro CV8|2001|2005|5.7L V8|235|8|0|m|RWD|coupe|4|58000|130|3|muscle,collector|vt-vz
torana|Holden|Torana SL/R|1974|1977|5.0L V8|161|8|0|m|RWD|csedan|9|135000|110|4|muscle,collector|classic-h
vyute|Holden|Commodore Ute VY S|2002|2004|5.7L V8|225|8|0|m|RWD|ute|2|17500|210|0|ute,muscle|vt-vz
veute|Holden|Commodore Ute VE SV6|2007|2013|3.6L V6|195|6|0|a|RWD|ute|2|16500|180|0|ute|ve-vf
vfute|Holden|Commodore VF SS-V Ute|2013|2017|6.2L V8|304|8|0|m|RWD|ute|4|48000|90|2|ute,muscle|ve-vf
hsv|HSV|Clubsport R8|2008|2016|6.2L V8|325|8|0|m|RWD|sedan|4|61000|110|2|muscle|ve-vf
au|Ford|Falcon AU Forte|1998|2002|4.0L I6|157|6|0|a|RWD|sedan|1|4200|250|0|budget|au-bf
ba|Ford|Falcon BA XT|2002|2005|4.0L I6|182|6|0|a|RWD|sedan|1|6200|225|0|budget|au-bf
bf|Ford|Falcon BF XR6|2005|2008|4.0L I6|190|6|0|a|RWD|sedan|2|9500|200|0|budget,muscle|au-bf
fg|Ford|Falcon FG G6E|2008|2014|4.0L I6|195|6|0|a|RWD|sedan|2|13500|175|0|budget|fg
fgx|Ford|Falcon FG X XR8|2014|2016|5.0L supercharged V8|335|8|1|m|RWD|sedan|4|59000|85|3|muscle|fg
xr6t|Ford|Falcon XR6 Turbo BA|2002|2005|4.0L turbo I6|240|6|1|m|RWD|sedan|2|18500|190|1|muscle|au-bf
xr6tfg|Ford|Falcon XR6 Turbo FG|2008|2014|4.0L turbo I6|270|6|1|m|RWD|sedan|4|29500|160|1|muscle|fg
xr8|Ford|Falcon XR8 BF|2005|2008|5.4L V8|260|8|0|m|RWD|sedan|2|21000|185|1|muscle|au-bf
terr|Ford|Territory TX|2004|2016|4.0L I6|190|6|0|a|RWD|suv|1|8900|200|0|budget|au-bf
baute|Ford|Falcon Ute BA XR6|2002|2005|4.0L I6|182|6|0|m|RWD|ute|2|11500|220|0|ute|au-bf
fpv|FPV|GT BA|2003|2005|5.4L V8|290|8|0|m|RWD|sedan|4|48000|140|3|muscle,collector|au-bf
s13|Nissan|Silvia S13|1989|1993|1.8L turbo I4|129|4|1|m|RWD|coupe|3|24500|165|2|jdm|s-chassis
s14|Nissan|Silvia S14 200SX|1994|1999|2.0L turbo I4|147|4|1|m|RWD|coupe|3|26500|170|1|jdm|s-chassis
s15|Nissan|Silvia S15|1999|2002|2.0L turbo I4|184|4|1|m|RWD|coupe|3|42000|140|2|jdm|s-chassis
skyline71|Nissan|Skyline 2000 GT-R|1969|1972|2.0L twin-cam I6|118|6|0|m|RWD|coupe|9|260000|95|5|jdm,collector|r-chassis
r32|Nissan|Skyline R32 GTS-t|1989|1994|2.0L turbo I6|158|6|1|m|RWD|coupe|3|37000|165|2|jdm|r-chassis
r32g|Nissan|Skyline R32 GT-R|1989|1994|2.6L twin-turbo I6|206|6|1|m|AWD|coupe|9|118000|120|4|jdm,collector|r-chassis
r33|Nissan|Skyline R33 GTS25t|1993|1998|2.5L turbo I6|184|6|1|m|RWD|coupe|3|33500|160|1|jdm|r-chassis
r34|Nissan|Skyline R34 GT-T|1998|2002|2.5L turbo I6|206|6|1|m|RWD|coupe|3|64000|135|3|jdm|r-chassis
r34g|Nissan|Skyline R34 GT-R|1999|2002|2.6L twin-turbo I6|206|6|1|m|AWD|coupe|9|335000|85|5|jdm,collector|r-chassis
supra|Toyota|Supra JZA80|1993|2002|3.0L twin-turbo I6|206|6|1|m|RWD|coupe|9|125000|120|4|jdm,collector|jza
t86|Toyota|86 GTS|2012|2021|2.0L flat-4|152|4|0|m|RWD|coupe|3|23500|95|0|jdm|zn6
hilux|Toyota|Hilux SR5|2005|2015|3.0L turbo diesel I4|126|4|1|m|4WD|dualcab|2|25500|220|0|ute,diesel|hilux
hilux2|Toyota|Hilux Workmate|1997|2004|2.7L I4|108|4|0|m|RWD|dualcab|1|9500|290|0|ute,budget|hilux
lc|Toyota|LandCruiser 100|1998|2007|4.2L turbo diesel I6|151|6|1|a|4WD|boxsuv|2|41000|290|1|diesel|cruiser
lc79|Toyota|LandCruiser 79|2007|2021|4.5L turbo diesel V8|151|8|1|m|4WD|dualcab|2|69000|170|1|ute,diesel|cruiser
corolla|Toyota|Corolla Ascent|2007|2012|1.8L I4|100|4|0|a|FWD|hatch|1|9200|165|0|budget|corolla
corolla2|Toyota|Corolla AE112|1998|2001|1.8L I4|85|4|0|m|FWD|sedan|1|4300|230|0|budget|corolla
rx7|Mazda|RX-7 Series 6|1992|1998|1.3L twin-turbo rotary|176|2|1|m|RWD|coupe|9|78000|110|4|jdm,collector|fd
mx5|Mazda|MX-5 NA|1989|1997|1.6L I4|86|4|0|m|RWD|roadster|3|16500|175|1|jdm|mx5
mx5b|Mazda|MX-5 NC|2005|2014|2.0L I4|118|4|0|m|RWD|roadster|3|19500|115|0|jdm|mx5
evo|Mitsubishi|Lancer Evolution VIII|2003|2005|2.0L turbo I4|195|4|1|m|AWD|sedan|3|48000|130|3|jdm|evo
evox|Mitsubishi|Lancer Evolution X|2008|2016|2.0L turbo I4|217|4|1|m|AWD|sedan|3|46500|105|2|jdm|evo
triton|Mitsubishi|Triton GLX|2006|2015|2.5L turbo diesel I4|131|4|1|m|4WD|dualcab|2|15500|210|0|ute,diesel|triton
sti|Subaru|WRX STI|2005|2007|2.5L turbo flat-4|206|4|1|m|AWD|sedan|3|34500|155|1|jdm|gd
typer|Honda|Civic Type R|2007|2011|2.0L I4|148|4|0|m|FWD|hatch|3|21500|145|1|jdm|civic
patrol|Nissan|Patrol GU|1998|2012|3.0L turbo diesel I4|118|4|1|m|4WD|boxsuv|2|22500|270|0|diesel|patrol
navara|Nissan|Navara D40|2005|2015|2.5L turbo diesel I4|128|4|1|a|4WD|dualcab|2|14500|215|0|ute,diesel|navara
ranger|Ford|Ranger PX XLT|2011|2020|3.2L turbo diesel I5|147|5|1|a|4WD|dualcab|2|29500|175|0|ute,diesel|ranger
hiace|Toyota|HiAce LWB|2005|2018|3.0L turbo diesel I4|100|4|1|m|RWD|van|10|27500|240|0|truck,diesel|hiace
npr|Isuzu|NPR 65/45|2008|2018|5.2L turbo diesel I4|114|4|1|m|RWD|tbox|10|52000|260|0|truck,diesel|npr
hino|Hino|300 Series 616|2011|2020|4.0L turbo diesel I4|110|4|1|a|RWD|ttray|10|49000|230|0|truck,diesel|hino300
canter|Mitsubishi|Canter 515|2005|2016|3.0L turbo diesel I4|107|4|1|m|RWD|ttray|10|36000|250|0|truck,diesel|canter
dyna|Toyota|Dyna 200|2001|2011|3.7L diesel I4|88|4|0|m|RWD|tbox|10|23500|290|0|truck,diesel|dyna
lcv|Iveco|Daily delivery van|2012|2019|3.0L turbo diesel I4|125|4|1|a|RWD|van|10|31000|240|0|truck,diesel|daily
rigid|Hino|500 heavy rigid|2010|2019|7.7L turbo diesel I6|206|6|1|m|RWD|rigid|10|88000|430|1|truck,diesel|hino500
rigid2|Isuzu|FVZ heavy rigid|2009|2018|7.8L turbo diesel I6|221|6|1|a|RWD|rigid|10|97000|410|1|truck,diesel|fseries
prime|Kenworth|T409 prime mover|2008|2018|14.9L turbo diesel I6|410|6|1|m|RWD|prime|10|165000|980|2|truck,diesel|kenworth
prime2|Volvo|FH16 prime mover|2010|2019|16.1L turbo diesel I6|441|6|1|a|RWD|primeco|10|148000|890|2|truck,diesel|volvofh
f40|Ferrari|F40|1987|1992|2.9L twin-turbo V8|352|8|1|m|RWD|super|9|4300000|22|5|exotic,collector|ferrari-c
f50|Ferrari|F50|1995|1997|4.7L V12|382|12|0|m|RWD|super|9|7600000|16|5|exotic,collector|ferrari-c
f360|Ferrari|360 Modena|1999|2005|3.6L V8|294|8|0|m|RWD|super|8|165000|48|3|exotic|ferrari-v8
f430|Ferrari|F430|2004|2009|4.3L V8|360|8|0|a|RWD|super|8|245000|38|3|exotic|ferrari-v8
f458|Ferrari|458 Italia|2009|2015|4.5L V8|419|8|0|a|RWD|super|8|415000|26|3|exotic|ferrari-v8
f488|Ferrari|488 GTB|2015|2019|3.9L twin-turbo V8|492|8|1|a|RWD|super|8|435000|19|3|exotic|ferrari-v8t
f8|Ferrari|F8 Tributo|2019|2023|3.9L twin-turbo V8|530|8|1|a|RWD|super|8|560000|9|3|exotic|ferrari-v8t
f296|Ferrari|296 GTB|2022|2025|3.0L twin-turbo V6 hybrid|610|6|1|a|RWD|super|8|640000|6|4|exotic|ferrari-v8t
testa|Ferrari|Testarossa|1984|1991|4.9L flat-12|287|12|0|m|RWD|wedge|9|390000|42|4|exotic,collector|ferrari-c
countach|Lamborghini|Countach|1974|1990|5.2L V12|335|12|0|m|RWD|wedge|9|1250000|32|5|exotic,collector|lambo-v12
diablo|Lamborghini|Diablo|1990|2001|5.7L V12|362|12|0|m|RWD|wedge|9|620000|36|5|exotic,collector|lambo-v12
murci|Lamborghini|Murcielago|2001|2010|6.2L V12|426|12|0|m|AWD|super|8|520000|33|4|exotic|lambo-v12
gallardo|Lamborghini|Gallardo|2003|2013|5.0L V10|382|10|0|a|AWD|super|8|215000|42|2|exotic|lambo-v10
aventador|Lamborghini|Aventador|2011|2022|6.5L V12|515|12|0|a|AWD|super|8|690000|18|4|exotic|lambo-v12
huracan|Lamborghini|Huracan|2014|2024|5.2L V10|449|10|0|a|AWD|super|8|425000|17|3|exotic|lambo-v10
fordgt|Ford|GT|2017|2022|3.5L twin-turbo V6|482|6|1|a|RWD|super|9|1100000|8|5|exotic,collector|ford-gt
pista|Ferrari|488 Pista|2018|2020|3.9L twin-turbo V8|530|8|1|a|RWD|super|9|950000|6|4|exotic,collector|ferrari-v8t
jesko|Koenigsegg|Jesko|2021|2025|5.0L twin-turbo V8|955|8|1|a|RWD|super|9|5500000|2|5|exotic,collector|koenigsegg
chiron|Bugatti|Chiron|2016|2022|8.0L quad-turbo W16|1103|16|1|a|AWD|super|9|5200000|4|5|exotic,collector|bugatti
huayra|Pagani|Huayra R|2021|2023|6.0L V12|625|12|0|m|RWD|super|9|4200000|1|5|exotic,collector|pagani
v12vantage|Aston Martin|V12 Vantage Roadster|2022|2023|5.2L twin-turbo V12|515|12|1|a|RWD|gt|9|650000|5|4|exotic,collector|aston
eclipse|Mitsubishi|Eclipse movie car|1995|1995|2.0L turbo four|157|4|1|m|FWD|coupe|9|180000|60|4|jdm,collector|dsm
r34ff|Nissan|Skyline R34 movie car|1999|2002|2.6L twin-turbo inline-six|206|6|1|m|AWD|coupe|9|900000|40|5|jdm,collector,legend|nissan-r34
veneno|Lamborghini|Veneno|2013|2014|6.5L V12|552|12|0|a|AWD|super|8|6500000|3|5|exotic,collector|lambo-v12
revuelto|Lamborghini|Revuelto|2023|2025|6.5L V12 hybrid|747|12|0|a|AWD|super|8|1180000|3|5|exotic|lambo-v12
granturismo|Maserati|GranTurismo|2007|2019|4.7L V8|338|8|0|a|RWD|gt|8|92000|62|2|exotic,euro|maserati
mc20|Maserati|MC20|2021|2025|3.0L twin-turbo V6|463|6|1|a|RWD|super|8|385000|8|4|exotic|maserati
giulia|Alfa Romeo|Giulia Quadrifoglio|2016|2023|2.9L twin-turbo V6|375|6|1|a|RWD|sedan|8|83000|52|2|euro|alfa
a4c|Alfa Romeo|4C|2013|2020|1.7L turbo I4|177|4|1|a|RWD|super|8|92000|34|3|euro,collector|alfa
e30|BMW|M3 E30|1986|1991|2.3L I4|147|4|0|m|RWD|csedan|9|128000|160|4|euro,collector|bmw-classic
e46|BMW|M3 E46|2000|2006|3.2L I6|252|6|0|m|RWD|coupe|6|52000|140|2|euro|bmw-e
e92|BMW|M3 E92|2007|2013|4.0L V8|309|8|0|m|RWD|coupe|6|49000|115|2|euro|bmw-e
f80|BMW|M3 F80|2014|2018|3.0L twin-turbo I6|317|6|1|a|RWD|sedan|6|68000|80|1|euro|bmw-f
g80|BMW|M3 G80|2020|2025|3.0L twin-turbo I6|375|6|1|a|RWD|sedan|6|138000|32|2|euro|bmw-g
e39|BMW|M5 E39|1998|2003|4.9L V8|294|8|0|m|RWD|sedan|6|47000|170|3|euro,collector|bmw-e
f90|BMW|M5 F90|2017|2023|4.4L twin-turbo V8|460|8|1|a|AWD|sedan|6|139000|52|2|euro|bmw-g
m4|BMW|M4 F82|2014|2020|3.0L twin-turbo I6|317|6|1|a|RWD|coupe|6|73000|72|1|euro|bmw-f
m2|BMW|M2 F87|2016|2021|3.0L turbo I6|272|6|1|m|RWD|coupe|6|71000|58|2|euro|bmw-f
c63|Mercedes-Benz|C63 AMG W204|2008|2014|6.2L V8|336|8|0|a|RWD|sedan|6|49000|110|1|euro|merc-204
e63|Mercedes-Benz|E63 AMG W212|2011|2016|5.5L twin-turbo V8|410|8|1|a|RWD|sedan|6|58000|105|1|euro|merc-212
sls|Mercedes-Benz|SLS AMG|2010|2014|6.2L V8|420|8|0|a|RWD|gt|9|385000|28|4|euro,exotic,collector|merc-amg
amggt|Mercedes-Benz|AMG GT|2015|2022|4.0L twin-turbo V8|375|8|1|a|RWD|gt|6|172000|38|2|euro,exotic|merc-amg
g63|Mercedes-Benz|G63 AMG|2013|2023|4.0L twin-turbo V8|430|8|1|a|4WD|boxsuv|5|248000|58|2|euro|merc-g
cos|Mercedes-Benz|190E 2.3-16 Cosworth|1984|1988|2.3L I4|136|4|0|m|RWD|csedan|9|58000|195|4|euro,collector|merc-201
p911|Porsche|911 Carrera 997|2004|2012|3.6L flat-6|239|6|0|m|RWD|fastback|6|98000|92|2|euro|p-997
p911t|Porsche|911 Turbo 997|2006|2013|3.6L twin-turbo flat-6|353|6|1|m|AWD|fastback|6|158000|70|3|euro,exotic|p-997
gt3|Porsche|911 GT3 991|2013|2019|4.0L flat-6|368|6|0|m|RWD|fastback|6|315000|22|3|euro,exotic|p-991
gt2|Porsche|911 GT2 RS 991|2017|2019|3.8L twin-turbo flat-6|515|6|1|a|RWD|fastback|9|690000|9|5|euro,exotic,collector|p-991
gt4|Porsche|Cayman GT4|2015|2023|4.0L flat-6|309|6|0|m|RWD|midcoupe|6|188000|25|3|euro|p-98x
p918|Porsche|918 Spyder|2013|2015|4.6L V8 hybrid|652|8|0|a|AWD|super|9|2650000|8|5|exotic,collector|p-918
p944|Porsche|944 Turbo|1985|1991|2.5L turbo I4|162|4|1|m|RWD|ccoupe|6|46000|185|3|euro,collector|p-944
boxster|Porsche|Boxster 987|2004|2012|2.7L flat-6|180|6|0|m|RWD|roadster|6|39000|105|1|euro|p-98x
rs3|Audi|RS3|2015|2022|2.5L turbo I5|270|5|1|a|AWD|hatch|6|67000|68|1|euro|audi-mqb
rs4|Audi|RS4 B7|2006|2008|4.2L V8|309|8|0|m|AWD|sedan|6|42000|140|2|euro|audi-b
rs6|Audi|RS6 Avant C7|2013|2018|4.0L twin-turbo V8|412|8|1|a|AWD|wagon|6|102000|88|2|euro|audi-c
r8v8|Audi|R8 V8|2007|2014|4.2L V8|309|8|0|m|AWD|super|6|112000|58|2|euro,exotic|audi-r8
r8v10|Audi|R8 V10|2015|2023|5.2L V10|449|10|0|a|AWD|super|6|228000|30|3|euro,exotic|audi-r8
rs7|Audi|RS7|2013|2023|4.0L twin-turbo V8|412|8|1|a|AWD|sedan|6|112000|70|2|euro|audi-c
ttrs|Audi|TT RS|2009|2022|2.5L turbo I5|250|5|1|a|AWD|coupe|6|64000|78|2|euro|audi-mqb
gti|Volkswagen|Golf GTI Mk6|2009|2013|2.0L turbo I4|155|4|1|a|FWD|hatch|5|14500|145|0|euro,budget|vw-golf
golfr|Volkswagen|Golf R Mk7|2014|2020|2.0L turbo I4|206|4|1|a|AWD|hatch|5|35500|90|0|euro|audi-mqb
r32v|Volkswagen|Golf R32 Mk5|2006|2009|3.2L V6|184|6|0|a|AWD|hatch|5|21500|145|2|euro|vw-golf
scir|Volkswagen|Scirocco R|2011|2016|2.0L turbo I4|188|4|1|a|FWD|hatch|5|21000|110|1|euro|vw-golf
m570|McLaren|570S|2015|2021|3.8L twin-turbo V8|419|8|1|a|RWD|super|7|218000|21|2|exotic|mclaren
m650|McLaren|650S|2014|2017|3.8L twin-turbo V8|478|8|1|a|RWD|super|7|255000|21|3|exotic|mclaren
m720|McLaren|720S|2017|2022|4.0L twin-turbo V8|530|8|1|a|RWD|super|7|385000|14|3|exotic|mclaren
m750|McLaren|750S|2023|2025|4.0L twin-turbo V8|552|8|1|a|RWD|super|7|595000|4|4|exotic|mclaren
p1|McLaren|P1|2013|2015|3.8L twin-turbo V8 hybrid|674|8|1|a|RWD|super|9|2750000|7|5|exotic,collector|mclaren
vantage|Aston Martin|Vantage V8|2005|2017|4.7L V8|313|8|0|m|RWD|gt|7|82000|62|2|exotic,euro|aston
db9|Aston Martin|DB9|2004|2016|5.9L V12|350|12|0|a|RWD|gt|7|79000|65|2|exotic,euro|aston
dbs|Aston Martin|DBS V12|2007|2012|5.9L V12|380|12|0|m|RWD|gt|7|198000|36|4|exotic,collector|aston
db11|Aston Martin|DB11|2016|2023|5.2L twin-turbo V12|447|12|1|a|RWD|gt|7|188000|29|3|exotic|aston
ftype|Jaguar|F-Type R|2014|2023|5.0L supercharged V8|405|8|1|a|AWD|gt|7|92000|52|2|euro|jaguar
xkr|Jaguar|XKR|2006|2014|5.0L supercharged V8|375|8|1|a|RWD|gt|7|52000|88|2|euro|jaguar
conti|Bentley|Continental GT|2004|2018|6.0L twin-turbo W12|412|12|1|a|AWD|gt|5|88000|78|2|euro,exotic|bentley
ghost|Rolls-Royce|Ghost|2010|2020|6.6L twin-turbo V12|420|12|1|a|RWD|lux|5|225000|52|3|euro,exotic|rolls
wraith|Rolls-Royce|Wraith|2013|2022|6.6L twin-turbo V12|465|12|1|a|RWD|gt|5|335000|32|4|euro,exotic|rolls
elise|Lotus|Elise S|2006|2021|1.8L I4|100|4|0|m|RWD|midroad|7|56000|58|2|euro|lotus
exige|Lotus|Exige S|2006|2021|3.5L supercharged V6|257|6|1|m|RWD|midcoupe|7|96000|40|3|euro|lotus
megane|Renault|Megane RS 250|2010|2016|2.0L turbo I4|184|4|1|m|FWD|hatch|5|21000|115|1|euro|renault
clio|Renault|Clio RS 200|2009|2013|2.0L I4|147|4|0|m|FWD|hatch|5|17500|115|1|euro|renault
p205|Peugeot|205 GTI|1987|1994|1.9L I4|75|4|0|m|FWD|chatch|9|31000|185|3|euro,collector|peugeot-c
p308|Peugeot|308 GTi|2015|2020|1.6L turbo I4|200|4|1|m|FWD|hatch|5|22500|88|1|euro|peugeot
a110|Alpine|A110|2018|2023|1.8L turbo I4|185|4|1|a|RWD|midcoupe|5|96000|28|3|euro,collector|renault
v850|Volvo|850R|1995|1997|2.3L turbo I5|184|5|1|a|FWD|wagon|5|19500|240|3|euro,collector|volvo-c
v60|Volvo|V60 Polestar|2014|2018|3.0L turbo I6|258|6|1|a|AWD|wagon|5|42000|98|3|euro|volvo
s60|Volvo|S60 Polestar|2013|2018|3.0L turbo I6|258|6|1|a|AWD|sedan|5|38500|100|3|euro|volvo
cooper|Mini|Cooper S R56|2007|2013|1.6L turbo I4|128|4|1|m|FWD|chatch|5|10500|130|0|euro,budget|mini
jcw|Mini|John Cooper Works F56|2015|2022|2.0L turbo I4|170|4|1|a|FWD|chatch|5|29500|68|1|euro|mini
mustang65|Ford|Mustang Convertible|1965|1966|4.7L V8|168|8|0|m|RWD|roadster|4|62000|120|3|muscle,collector|classic-h
mustang67|Ford|Mustang Fastback|1967|1968|6.4L V8|239|8|0|m|RWD|coupe|9|165000|95|4|muscle,collector|classic-h
camaro67|Chevrolet|Camaro SS 350|1967|1969|5.7L V8|220|8|0|m|RWD|coupe|4|78000|110|3|muscle,collector|classic-h
charger70|Dodge|Charger R/T|1970|1970|7.2L V8|280|8|0|a|RWD|coupe|9|140000|90|4|muscle,collector|classic-h
model3|Tesla|Model 3|2018|2023|dual electric motors|336|0|0|a|AWD|sedan|5|42000|60|1|euro|tesla
troadster|Tesla|Roadster|2020|2025|three electric motors|750|0|0|a|AWD|super|8|650000|3|5|exotic|tesla
urus|Lamborghini|Urus|2018|2024|4.0L twin-turbo V8|478|8|1|a|AWD|suv|8|390000|30|3|exotic|urus
grsupra|Toyota|GR Supra|2019|2025|3.0L turbo I6|285|6|1|a|RWD|coupe|3|88000|35|2|jdm|a90
s2000|Honda|S2000 JS Racing|1999|2009|2.2L VTEC I4|177|4|0|m|RWD|roadster|3|68000|110|4|jdm,collector|s2000
a5|Audi|A5 Sportback|2021|2024|2.0L turbo I4|150|4|1|a|AWD|sedan|5|62000|45|0|euro|audi-mlb
eg6|Honda|Civic EG6|1991|1995|1.6L VTEC I4|118|4|0|m|FWD|hatch|3|24000|190|2|jdm|civic
z350|Nissan|350Z|2003|2008|3.5L V6|206|6|0|m|RWD|coupe|3|19500|140|1|jdm|r-chassis
def90|Land Rover|Defender 90|1990|2006|2.5L turbo diesel I5|91|5|1|m|4WD|boxsuv|5|42000|220|2|euro,diesel|cruiser
lc300|Toyota|LandCruiser 300|2021|2024|3.3L twin-turbo diesel V6|227|6|1|a|4WD|boxsuv|2|128000|55|2|diesel|cruiser
rwb930|Porsche|911 RWB (930)|1978|1989|3.3L turbo flat-6|221|6|1|m|RWD|fastback|9|260000|90|5|euro,collector|p-997
mx5race|Mazda|MX-5 NC Race Car|2006|2014|2.0L I4|125|4|0|m|RWD|roadster|3|26000|60|2|jdm|mx5
ranger02|Ford|Ranger Super Cab|1999|2006|2.5L turbo diesel I4|80|4|1|m|4WD|dualcab|2|12500|260|0|ute,diesel|ranger
towtruck|Ford|Tow Truck|1988|1995|7.3L diesel V8|134|8|0|m|RWD|ute|10|32000|310|1|truck,diesel|ranger`;
const CM={1:.52,2:.72,3:1,4:1.05,5:1.5,6:2,7:3.2,8:5.5,9:3,10:1.7}, REF={1:7e3,2:18e3,3:32e3,4:5e4,5:3e4,6:9e4,7:15e4,8:35e4,9:3e5,10:5e4};
// published size in mm: length width height wheelbase
const DIM=Object.fromEntries(`model3 4694 1849 1443 2875|troadster 4500 1970 1200 2700|urus 5112 2016 1638 3003|grsupra 4379 1865 1292 2470|s2000 4135 1750 1270 2400|a5 4757 1843 1390 2824|v12vantage 4514 1981 1274 2705|eclipse 4375 1745 1300 2510|r34ff 4600 1785 1360 2665|fordgt 4763 2003 1110 2710|pista 4605 1975 1206 2650|jesko 4610 2030 1210 2700|chiron 4544 2038 1212 2711|huayra 4900 2070 1200 2800|mustang65 4613 1732 1300 2743|mustang67 4661 1801 1310 2743|camaro67 4691 1842 1300 2743|charger70 5283 1948 1350 2972|eg6 4070 1695 1350 2570|z350 4310 1815 1315 2650|def90 3883 1790 1967 2360|lc300 4950 1980 1945 2850|rwb930 4291 1900 1280 2272|mx5race 4000 1720 1245 2330|ranger02 5030 1760 1760 3000|towtruck 5700 2000 2100 3400|vt 4884 1842 1450 2788|vx 4891 1842 1450 2788|vy 4876 1842 1450 2788|ve 4894 1899 1476 2915|ve6 4894 1899 1476 2915|vf 4964 1898 1471 2915|monaro 4789 1841 1397 2788|torana 4500 1704 1330 2587|vyute 5040 1845 1475 2939|vfute 5040 1899 1484 3009|veneno 5020 2075 1165 2700|skyline71 4330 1665 1370 2570|veute 5040 1899 1480 3009|hsv 4943 1899 1467 2915|au 4907 1870 1435 2793|ba 4916 1864 1444 2829|bf 4916 1864 1444 2829|fg 4955 1868 1453 2838|fgx 4949 1868 1494 2838|xr6t 4916 1864 1435 2829|xr6tfg 4970 1868 1433 2838|xr8 4916 1864 1435 2829|terr 4856 1898 1714 2842|baute 5050 1870 1480 3104|fpv 4920 1864 1435 2829|s13 4470 1690 1290 2475|s14 4500 1730 1295 2525|s15 4445 1695 1285 2525|r32 4530 1695 1340 2615|r32g 4545 1755 1340 2615|r33 4640 1720 1340 2720|r34 4580 1725 1340 2665|r34g 4600 1785 1360 2665|supra 4515 1810 1275 2550|t86 4240 1775 1320 2570|hilux 5255 1835 1810 3085|hilux2 4940 1690 1700 2850|lc 4890 1940 1890 2850|lc79 5270 1870 1955 3180|corolla 4220 1760 1515 2600|corolla2 4315 1690 1385 2465|rx7 4285 1760 1230 2425|mx5 3970 1675 1235 2265|mx5b 3995 1720 1245 2330|evo 4490 1770 1450 2625|evox 4495 1810 1480 2650|triton 5000 1800 1780 3000|sti 4465 1740 1425 2525|typer 4270 1785 1445 2635|patrol 5050 1930 1855 2970|navara 5220 1850 1780 3200|ranger 5351 1850 1821 3220|hiace 4695 1695 1980 2570|npr 6700 2050 2300 3815|hino 6400 1995 2200 3500|canter 6200 1995 2150 3350|dyna 6000 1880 2150 3300|lcv 5960 2000 2450 3520|rigid 8900 2470 2750 5000|rigid2 9400 2480 2850 5400|prime 7200 2490 3100 5000|prime2 6500 2500 3550 3900|f40 4358 1970 1124 2450|f50 4480 1986 1120 2580|f360 4477 1922 1214 2600|f430 4512 1923 1214 2600|f458 4527 1937 1213 2650|f488 4568 1952 1213 2650|f8 4611 1979 1206 2650|f296 4565 1958 1187 2600|testa 4485 1976 1130 2550|countach 4140 1995 1070 2500|diablo 4460 2040 1105 2650|murci 4580 2045 1135 2665|gallardo 4300 1900 1165 2560|aventador 4780 2030 1136 2700|huracan 4459 1924 1165 2620|revuelto 4947 2033 1160 2779|granturismo 4881 1915 1353 2942|mc20 4669 1965 1224 2700|giulia 4639 1873 1426 2820|a4c 3989 1864 1183 2380|e30 4345 1680 1370 2562|e46 4492 1780 1372 2731|e92 4615 1804 1418 2761|f80 4671 1877 1424 2812|g80 4794 1903 1433 2857|e39 4784 1800 1432 2830|f90 4965 1903 1473 2982|m4 4671 1870 1383 2812|m2 4468 1854 1410 2693|c63 4726 1795 1433 2765|e63 4900 1870 1450 2874|sls 4638 1939 1262 2680|amggt 4546 1939 1288 2630|g63 4763 1855 1938 2850|cos 4430 1706 1361 2665|p911 4427 1808 1310 2350|p911t 4450 1852 1300 2350|gt3 4545 1852 1269 2457|gt2 4549 1880 1297 2453|gt4 4438 1817 1266 2484|p918 4643 1940 1167 2730|p944 4230 1735 1275 2400|boxster 4329 1801 1292 2415|rs3 4343 1800 1411 2631|rs4 4589 1816 1415 2648|rs6 4979 1936 1461 2915|r8v8 4431 1904 1252 2650|r8v10 4426 1940 1240 2650|rs7 5012 1911 1419 2915|ttrs 4198 1842 1342 2468|gti 4213 1779 1469 2578|golfr 4276 1790 1436 2630|r32v 4246 1759 1465 2578|scir 4256 1820 1398 2578|m570 4530 1916 1202 2670|m650 4512 1908 1199 2670|m720 4543 1930 1196 2670|m750 4569 1930 1196 2670|p1 4588 1946 1188 2670|vantage 4380 1866 1255 2600|db9 4710 1875 1270 2740|dbs 4721 1905 1280 2740|db11 4739 1940 1279 2805|ftype 4470 1923 1311 2622|xkr 4791 1892 1322 2752|conti 4804 1916 1390 2745|ghost 5399 1948 1550 3295|wraith 5269 1947 1507 3112|elise 3785 1719 1117 2300|exige 4084 1802 1129 2370|megane 4299 1848 1435 2636|clio 4017 1769 1484 2585|p205 3705 1572 1355 2420|p308 4253 1804 1446 2617|a110 4180 1798 1252 2419|v850 4710 1760 1415 2665|v60 4635 1865 1484 2776|s60 4635 1865 1484 2776|cooper 3714 1683 1407 2467|jcw 3850 1727 1414 2495`.split('|').map(x=>{const[i,...n]=x.trim().split(' ');return[i,n.map(v=>v/1000)]}));
export const MODELS=RAW.trim().split('\n').map(l=>{
  const [id,make,model,y0,y1,engine,kw,cyl,turbo,gear,drive,body,cls,value,km,rarity,tags,platform]=l.split('|');
  const m={dim:DIM[id],id,make,model,y0:+y0,y1:+y1,engine,kw:+kw,cyl:+cyl,turbo:turbo==='1',manual:gear==='m',drive,body,cls:+cls,value:+value,km:+km*1e3,rarity:+rarity,tags:tags.split(','),platform};
  m.pm=CM[m.cls]*Math.min(3.2,Math.max(.6,(m.value/REF[m.cls])**.38)); // parts price multiplier
  m.lab=m.value>15e4?2.1:m.cls>=5&&m.cls<=9?1.45:m.cls===1?.72:m.cls===2?.86:1;                        // labour rate multiplier
  m.ev=engine.includes('electric');m.exotic=m.tags.includes('exotic'); m.truck=m.cls===10;
  m.mid=['super','wedge','midcoupe','midroad','fastback'].includes(body);
  return m;});
export const MODEL=Object.fromEntries(MODELS.map(m=>[m.id,m]));
export const COLOURS=[['Alpine white','#e9ebec',0],['Midnight black','#08090b',.4],['Gunmetal','#3a3f45',.7],['Sterling silver','#a9b0b6',.8],['Racing red','#b3060d',.15],['Electric blue','#0a45c4',.55],['Deep navy','#0b1a3a',.6],['Burnt orange','#c9440a',.45],['Signal yellow','#e8b800',.1],['British green','#0b3423',.5],['Midnight plum','#2c1238',.7],['Bronze','#6b4a2b',.75],['Champagne','#b8a684',.7],['Teal','#0a6470',.55],['Lime','#7fb414',.35],['Maroon','#48090f',.6]];
