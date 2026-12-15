import {DatabaseSync} from 'node:sqlite';
import {randomBytes} from 'node:crypto';
import {Room} from '@colyseus/core';

export function challenge(date=new Date()){
  const day=date.toISOString().slice(0,10);
  const weekend=[0,6].includes(date.getUTCDay());
  return {day,season:day.slice(0,7),weekend,goal:weekend?3000:1000};
}
export function communityStore(path){
  const db=new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS drivers (
      owner TEXT PRIMARY KEY, alias TEXT UNIQUE NOT NULL, club TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS distances (
      owner TEXT, day TEXT, metres INTEGER NOT NULL, PRIMARY KEY(owner,day)
    );
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY, created INTEGER, room TEXT, reporter TEXT, subject TEXT
    );
  `);
  const add=db.prepare('INSERT OR IGNORE INTO drivers VALUES (?,?,?)');
  const record=db.prepare(`INSERT INTO distances VALUES (?,?,?)
    ON CONFLICT(owner,day) DO UPDATE SET metres=metres+excluded.metres`);
  const top=db.prepare(`SELECT alias,club,sum(metres) metres,
    sum(CASE WHEN day=? THEN metres ELSE 0 END) today FROM distances JOIN drivers USING(owner)
    WHERE day>=? AND day<? GROUP BY owner ORDER BY metres DESC, alias LIMIT 10`);
  const report=db.prepare('INSERT INTO reports(created,room,reporter,subject) VALUES (?,?,?,?)');
  return {
    register(owner,club){
      if(!owner.startsWith('user:')||!['sun','sea','forest'].includes(club))return null;
      add.run(owner,'Tay lái '+randomBytes(4).toString('hex').toUpperCase(),club);
      return db.prepare('SELECT alias,club FROM drivers WHERE owner=?').get(owner);
    },
    add(owner,metres,date){
      if(!owner.startsWith('user:')||!Number.isSafeInteger(metres)||metres<=0||metres>100)return;
      record.run(owner,challenge(date).day,metres);
    },
    progress(owner,date){
      const c=challenge(date);
      const {today,metres}=db.prepare(`SELECT coalesce(sum(CASE WHEN day=? THEN metres ELSE 0 END),0) today,
        coalesce(sum(metres),0) metres FROM distances WHERE owner=? AND day>=? AND day<?`).get(c.day,owner,c.season+'-01',c.season+'-32');
      return {today,metres,goal:c.goal};
    },
    board(date){
      const c=challenge(date);
      return {...c,leaders:top.all(c.day,c.season+'-01',c.season+'-32')};
    },
    remove(owner){
      db.prepare('DELETE FROM distances WHERE owner=?').run(owner);
      db.prepare('DELETE FROM drivers WHERE owner=?').run(owner);
    },
    report(room,by,against){report.run(Date.now(),room,by,against)},
    close(){db.close()}
  };
}
let store;
export const community=()=>store??=communityStore(process.env.CONVOY_DB||':memory:');
export class Community extends Room {
  onCreate(){
    this.onMessage('refresh',c=>{
      if(c.userData>Date.now())return;
      c.userData=Date.now()+5000;
      c.send('board',community().board());
    });
  }
  onJoin(c){c.send('board',community().board())}
}
