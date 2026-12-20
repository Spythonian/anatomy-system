import Image from 'next/image';

export default function SystemThumbnail({systemId}:{systemId:string}){
 return <Image className="system-thumbnail" src={`/images/systems/${systemId.replace('system:','')}.webp`} width={200} height={200} alt="" unoptimized/>;
}
