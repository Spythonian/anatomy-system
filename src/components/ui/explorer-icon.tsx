import type {CSSProperties} from 'react';

// Original schematic navigation symbols; the anatomical models remain the learning assets.
const paths:Record<string,string>={
 body:'M12 3a2 2 0 1 0 0 .01M9 8h6l3 6-2 1-2-4v5l1 6h-2l-1-5-1 5H9l1-6v-5l-2 4-2-1z',
 skeletal:'M7 4a2 2 0 0 0-3 3l4 4 5 5 4 4a2 2 0 0 0 3-3 2 2 0 0 0-3-3l-6-6a2 2 0 0 0-4-4z',
 muscular:'M4 17c3-1 2-6 5-7l2 2 3-1 1-6 3-1 2 3-2 4c4 5 1 10-4 10H7zM5 16l4 3m5-8 3 3',
 nervous:'M12 6c-2-5-7-2-6 1-4 1-3 6-1 7-2 3 2 6 5 4l2 2 2-2c3 2 7-1 5-4 2-1 3-6-1-7 1-3-4-6-6-1v14M8 8l1 3-2 2m9-5-1 3 2 2',
 cardiovascular:'M12 7C7 0 1 7 5 12l7 9 7-9c4-5-2-12-7-5zM3 12h5l2-3 3 7 2-4h6',
 respiratory:'M11 3v8l-4-4C4 8 2 14 3 19c1 3 6 1 8-2V9m2-6v8l4-4c3 1 5 7 4 12-1 3-6 1-8-2V9',
 digestive:'M13 3v5c3-3 7 0 7 4s-4 6-8 4c-2-1-3-4-5-2-2 2 1 3 3 4s3 3-1 3H5M9 3v6',
 urinary:'M7 6C2 5 1 16 6 17c4 1 5-5 2-6 2-2 1-4-1-5zm10 0c5-1 6 10 1 11-4 1-5-5-2-6-2-2-1-4 1-5zM8 15l2 4m6-4-2 4m-4 0h4v3h-4z',
 reproductive:'M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 0v8m-3-3h6M15 6l5-4m-4 0h4v4',
 endocrine:'M12 3v18M6 7c-5-4-5 8 0 6l4-3-4-3zm12 0c5-4 5 8 0 6l-4-3 4-3zM9 17l3-2 3 2-3 2z',
 lymphatic:'M12 3v18M5 7l7 5 7-5M5 17l7-5 7 5M5 5v4m14-4v4M5 15v4m14-4v4M10 4h4m-4 16h4',
 integumentary:'m3 8 9-4 9 4-9 4-9-4zm0 5 9 4 9-4M3 18l9 4 9-4',
 search:'m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 layers:'m3 7 9-5 9 5-9 5-9-5zm0 5 9 5 9-5M3 17l9 5 9-5',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 focus:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 12h8m-4-4v8',
 eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
 hide:'m3 3 18 18M10 5c7-1 12 7 12 7l-4 4M6 6l-4 6s4 7 10 7l3-1M9 9a4 4 0 0 0 6 6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 left:'m14 5-7 7 7 7',right:'m10 5 7 7-7 7',up:'m5 14 7-7 7 7',down:'m5 10 7 7 7-7',
 front:'M7 3h10v18H7zM12 3v18M7 8h10',back:'M7 3h10v18H7zM12 3v18M7 16h10',
 cut:'m4 20 6-6m2-2 8-8m-8 0 8 8M8 15a3 3 0 1 0-4 4 3 3 0 0 0 4-4zm7-7a3 3 0 1 0 4-4 3 3 0 0 0-4 4',
 info:'M12 11v6m0-10h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
};
export default function ExplorerIcon({name,size=20,style}:{name:string;size?:number;style?:CSSProperties}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={style}><path d={paths[name]??paths.body}/></svg>;
}
