// Browser-local originals. A separate database per profile keeps guest photos separate.
export const albumLimit=60;
export function travelAlbum(owner,action,photo){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open('vnl:travel:1:'+(owner||'guest'),1);
    open.onupgradeneeded=()=>open.result.createObjectStore('photos',{keyPath:'id',autoIncrement:true});
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      const tx=db.transaction('photos',action==='list'?'readonly':'readwrite');
      const store=tx.objectStore('photos');
      let result,full=false;
      tx.oncomplete=()=>{db.close();resolve(result)};
      tx.onabort=()=>{db.close();reject(full?new Error('full'):tx.error)};
      if(action==='list'){
        store.getAll().onsuccess=e=>{result=e.target.result.reverse()};
      }else if(action==='delete'){
        store.delete(photo.id);
      }else if(action==='add'){
        store.count().onsuccess=e=>{
          if(e.target.result>=albumLimit){full=true;tx.abort();return}
          store.add(photo).onsuccess=e=>{result=e.target.result};
        };
      }else tx.abort();
    };
  });
}
