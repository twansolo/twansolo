// Preserve the ART compiler's hosted design while applying the self-declared account map.
const fs=require('node:fs')
const map=JSON.parse(fs.readFileSync('identity-map.json','utf8'))
const valid=a=>a?.provider==='github'&&/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(a.handle)
if(map.version!==1||!Array.isArray(map.accounts)||map.accounts.length!==2||!map.accounts.every(valid))throw Error('Expected exactly two valid GitHub accounts')
const primary=map.accounts.find(a=>'github:'+a.handle.toLowerCase()===map.primary)
const alias=map.accounts.find(a=>a!==primary)
if(!primary||!alias||alias.handle.toLowerCase()===primary.handle.toLowerCase())throw Error('Invalid primary or duplicate account')
const file='README.md',md=fs.readFileSync(file,'utf8')
const pattern=/^\[!\[[^\]\n]+\]\((https:\/\/readme\.commit\.press\/api\/readme\?[^)\n]+)\)\]\([^\n]+\)$/gm
const matches=[...md.matchAll(pattern)]
if(matches.length!==1)throw Error('Expected one hosted ART contribution image')
const image=new URL(matches[0][1])
if(image.searchParams.get('user')!==primary.handle)throw Error('ART source and primary account differ')
image.searchParams.set('alias',alias.handle)
const studio=new URL('https://readme.commit.press/identity')
studio.searchParams.set('primary',primary.handle)
studio.searchParams.set('alias',alias.handle)
studio.searchParams.set('name',map.name)
const label='Combined public GitHub activity for @'+primary.handle+' + @'+alias.handle
const next=md.replace(pattern,()=> '[!['+label+']('+image.href+')]('+studio.href+')')
fs.writeFileSync(file,next)
