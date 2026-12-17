import {datHour,datTimestamp} from '../dat-clock.js';

export function weekend(car){
  const day=Math.floor((datTimestamp(car)+7*3600000)/86400000+4)%7;
  return day===0||day===6;
}
export function marketFair(car){
  const h=datHour(car);
  return weekend(car)&&h>=6&&h<12;
}

export const tiles=[
  ['#ffba46','★','Sao'],['#7cd7cb','●','Tròn'],
  ['#ff9487','▲','Tam giác'],['#abbaff','◆','Thoi']
];
export function newBoard(random=Math.random){
  const cards=tiles.flatMap((_,i)=>[i,i]);
  for(let i=cards.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return {cards,found:[],flipped:[],moves:0};
}
export function flip(board,index){
  const {cards,found,flipped,moves}=board;
  if(!Number.isInteger(index)||index<0||index>=cards.length||found.includes(index)||flipped.includes(index)||flipped.length===2)return board;
  if(!flipped.length)return {...board,flipped:[index]};
  const pair=[flipped[0],index];
  return cards[index]===cards[pair[0]]
    ? {...board,moves:moves+1,found:[...found,...pair],flipped:[]}
    : {...board,moves:moves+1,flipped:pair};
}
