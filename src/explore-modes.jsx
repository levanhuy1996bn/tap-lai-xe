import React from 'react';
import {CarFront,Globe,Users} from 'lucide-react';

export default function ExploreModes({mode,region='city'}){
  const choices=[
    ['solo','/kham-pha',CarFront,'Chơi một mình'],
    ['world','/doan-xe/the-gioi/'+region,Globe,'Thế giới trực tuyến'],
    ['friends','/doan-xe',Users,'Chơi cùng bạn bè']
  ];
  return <nav className="explore-modes" aria-label="Chế độ khám phá">
    {choices.map(([id,url,Icon,title])=>{
      const content=<><Icon size={19} aria-hidden="true"/>{title}</>;
      return mode===id?<span key={id} aria-current="page">{content}</span>:<a key={id} href={url}>{content}</a>;
    })}
  </nav>;
}
