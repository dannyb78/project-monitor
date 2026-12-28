const storage = {
 read(key, fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},
 write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}},
 key(p){return 'project-monitor:v1:'+p.id+':'+p.repository+':'+p.branch+':'+p.adapter},
 quotaKey:'project-monitor:v1:github-retry-at'
};
