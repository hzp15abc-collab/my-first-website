// Compare equivalent small, medium and long sessions, normalized to 10
// player-days. Same players, seeds, difficulty and simple input policy.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {newGame,act} from '../src/econ.js'
import {bigCity} from '../src/data.js'
import assert from 'node:assert/strict'

if(process.argv[2]!=='single'){
  for(const flag of ['0','1']){
    const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'single'],{env:{...process.env,GZ3:flag},encoding:'utf8'})
    assert.equal(child.status,0,child.stderr)
    process.stdout.write(child.stdout)
  }
}else{
  for(const days of bigCity?[24,48,72]:[10,20,36]){
    let games=0,rents=0,total=0,gross=0,questions=0
    for(let hero=0;hero<5;hero++)for(let j=1;j<=Number(process.env.CITY_SEEDS||8);j++){
      const g=newGame({hero,days,mode:'dice',seed:j*7351,difficulty:1})
      games++
      for(let limit=0;g.phase!=='end';limit++){
        assert.ok(limit<days*10)
        let a={type:'roll',i:0}
        if(g.choice){
          a={type:'choose',i:g.choice.options.findIndex(o=>!o.disabled)}
          questions++
        }
        const result=act(g,a)
        assert.ok(result.length)
        for(const e of result){
          if(e.type!=='rent')continue
          rents++
          total+=e.amount
          gross+=e.gross
        }
      }
    }
    const rate=x=>+(x*10/(games*days*5)).toFixed(2)
    console.log(JSON.stringify({board:bigCity?96:36,days,games,rents:rate(rents),paid:rate(total),collected:rate(gross),questionsPer10:rate(questions)*5}))
  }
}
