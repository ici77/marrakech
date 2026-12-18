import { days, monuments } from './trip';

export type VisitCategory = 'monumento' | 'jardín' | 'plaza' | 'barrio' | 'museo' | 'experiencia'; export type VisitType = 'interior' | 'exterior' | 'paseo_libre';
export type VisitPriority = 'essential' | 'optional';
export interface VisitItem { id:string; name:string; city:string; category:VisitCategory; priority:VisitPriority; visitType:VisitType; description:string; dayIds:string[]; date:string; monumentId?:string; activityId?:string; admission?:string; image?:string | undefined }

const day = (id:string) => days.find(item => item.id === id)!;
const categoryFor: Record<string, VisitCategory> = { rahba:'plaza', jemaa:'plaza', koutoubia:'monumento', 'jardines-koutoubia':'jardín', 'bab-agnaou':'monumento', 'tumbas-saadi':'monumento', bahia:'monumento', 'ben-youssef':'monumento', qubba:'monumento', 'museo-marrakech':'museo', majorelle:'jardín', 'museo-bereber':'museo', 'dar-el-bacha':'monumento', 'jardin-secret':'jardín', 'el-badi':'monumento', mellah:'barrio', lazama:'monumento', ferblantiers:'plaza', 'zocos-marrakech':'barrio', 'palais-sebban':'monumento' };
const interiorIds=new Set(['bahia','tumbas-saadi','el-badi','ben-youssef','qubba','museo-marrakech','majorelle','museo-bereber','dar-el-bacha','jardin-secret','lazama','palais-sebban']); const exteriorIds=new Set(['koutoubia','bab-agnaou','jardines-koutoubia']);
const sharedDays: Record<string,string[]> = { bahia:['20-diciembre','22-diciembre'], 'tumbas-saadi':['20-diciembre','22-diciembre'], 'el-badi':['20-diciembre','22-diciembre'], mellah:['20-diciembre','22-diciembre'], lazama:['20-diciembre','22-diciembre'], ferblantiers:['20-diciembre','22-diciembre'] };
const cultural: VisitItem[] = monuments.map(monument => {
  const dayIds = sharedDays[monument.id] ?? [monument.dayId]; const scheduled = day(dayIds[0]!);
  return { id:monument.id, name:monument.name, city:'Marrakech', category:categoryFor[monument.id] ?? 'monumento', priority:monument.priority === 'essential' ? 'essential' : 'optional', visitType:interiorIds.has(monument.id)?'interior':exteriorIds.has(monument.id)?'exterior':'paseo_libre', description:monument.cultural || monument.name, dayIds, date:scheduled.date, monumentId:monument.id, admission:monument.admission, image:scheduled.destinationId === 'marrakech' ? '/images/marrakech.svg' : undefined };
});
const activityMetadata: Record<string,{category:VisitCategory;priority:VisitPriority}> = {
  '19-souk':{category:'barrio',priority:'essential'}, '19-cafe':{category:'experiencia',priority:'essential'}, '19-coco':{category:'experiencia',priority:'optional'}, '19-cena':{category:'experiencia',priority:'essential'},
  '20-tour':{category:'experiencia',priority:'essential'}, '20-glacier':{category:'experiencia',priority:'optional'}, '20-terraza':{category:'experiencia',priority:'essential'}, '20-cena-puestos':{category:'experiencia',priority:'essential'}, '20-jemaa-noche':{category:'experiencia',priority:'essential'},
  '21-globo':{category:'experiencia',priority:'essential'}, '21-chezali':{category:'experiencia',priority:'essential'}, '22-hammam':{category:'experiencia',priority:'essential'}, '22-cafe':{category:'experiencia',priority:'optional'}, '22-fontaine':{category:'experiencia',priority:'essential'}, '22-safran':{category:'experiencia',priority:'essential'}
};
const activityVisits: VisitItem[] = days.flatMap(item => item.activities.filter(activity => activityMetadata[activity.id]).map(activity => ({ id:`activity:${activity.id}`, name:activity.title, city:item.destinationId === 'marrakech' ? 'Marrakech' : item.destinationId, category:activityMetadata[activity.id]!.category, priority:activityMetadata[activity.id]!.priority, visitType:'paseo_libre', description:activity.description, dayIds:[item.id], date:item.date, activityId:activity.id, image:item.destinationId === 'marrakech' ? '/images/marrakech.svg' : undefined })));
export const visitCatalog: VisitItem[] = [...cultural, ...activityVisits];
export const visitForActivity = (activityId:string) => visitCatalog.find(item => item.activityId === activityId)?.id;
export const visitIdsForDay = (dayId:string) => visitCatalog.filter(item => item.dayIds.includes(dayId)).map(item => item.id);
export const essentialVisitIdsForDay = (dayId:string) => visitCatalog.filter(item => item.priority === 'essential' && item.dayIds.includes(dayId)).map(item => item.id);
