// All artistic/performance controls live here. Units: 1 scene unit = 10 cm.
export const CONFIG={
 colors:{background:'#f2eadc',cream:'#f3e5d0',accent:'#996a45',ceramic:'#e8dcc9',espresso:'#291207',latte:'#a97549'},
 scrollScreens:5.5, scrub:1, cameraDamping:.08,
 liquidBottom:.22,liquidTop:1.025,espressoFill:.35,latteFill:.90,
 foamThickness:.012, streamEspresso:.016,streamMilk:.026,
 mobileDpr:1.75,desktopDpr:2,minDpr:1,lowFps:45,
 steamCount:24,splashCount:40,powderCount:60,beanCount:3,
 exposure:.95,bloomStrength:.08,parallax:.07
};
export const saturate=x=>Math.min(1,Math.max(0,x));
export const range=(p,a,b)=>saturate((p-a)/(b-a));
export const ease=x=>x*x*(3-2*x);
export function recipe(p){
 const espresso=range(p,.10,.35),milk=range(p,.35,.60);
 return {espresso,milk,fill:p<.35?espresso*CONFIG.espressoFill:CONFIG.espressoFill+milk*(CONFIG.latteFill-CONFIG.espressoFill),foam:ease(range(p,.60,.70)),art:range(p,.63,.75),ingredients:range(p,.75,.90),finish:ease(range(p,.90,1))};
}
