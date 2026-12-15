(async () => {
  const APP_BOOT_STARTED_AT=Number(document.documentElement.dataset.appBootStarted)||performance.now(),APP_BOOT_MIN_MS=7000;
  await window.kikaDatabaseReady;
  let games = [
    {id:'hammer-vulcan',name:'Hammer of Vulcan',provider:'Pragmatic Play',img:'hammer-vulcan.webp',desc:'Forge your fortune in a volcanic world of fiery spins, ancient treasures and powerful wins.',rating:'4.8',users:241},
    {id:'magmas',name:'Magmas',provider:'Pragmatic Play',img:'magmas.webp',desc:'Journey beneath the mountains and uncover a glowing world of molten rewards.',rating:'4.7',users:186},
    {id:'christmas-carol',name:'Christmas Carol Megaways',provider:'Pragmatic Play',img:'christmas-carol.webp',desc:'A festive classic gets a magical spin with win-filled holiday reels.',rating:'4.9',users:153},
    {id:'hammer-vulcan-alt',name:'Hammer of Vulcan',provider:'Pragmatic Play',img:'hammer-vulcan-alt.webp',desc:'Step into the arena and test your luck with this fan-favorite slot.',rating:'4.8',users:241},
    {id:'fat-drac',name:'Fat Drac',provider:'Evoplay',img:'fat-drac.webp',desc:'Meet the mischievous vampire in a colorful adventure packed with surprises.',rating:'4.7',users:302},
    {id:'rabbits',name:'Rabbits',provider:'Pragmatic Play',img:'rabbits.webp',desc:'Hop into a playful woodland game full of lucky turns and charming characters.',rating:'4.6',users:278},
    {id:'chicken-drop',name:'Chicken Drop',provider:'Evoplay',img:'chicken-drop.webp',desc:'A farmyard favorite where every round brings a new chance to win.',rating:'4.8',users:264},
    {id:'chicken-chase',name:'Chicken Chase',provider:'Evoplay',img:'chicken-chase.webp',desc:'Chase golden rewards in a lively adventure with a cast of cheeky characters.',rating:'4.7',users:197},
    {id:'knight-king',name:'The Knight King',provider:'Pragmatic Play',img:'knight-king.webp',desc:'Take up your sword and set off on a cinematic quest for legendary treasure.',rating:'4.9',users:315},
    {id:'dinopolis',name:'Dinopolis',provider:'Evoplay',img:'dinopolis.webp',desc:'Travel back to a dazzling prehistoric city where dinosaurs rule the reels.',rating:'4.8',users:229},
    {id:'mighty-masks',name:'Mighty Masks',provider:'Nudgereels',img:'mighty-masks.webp',desc:'Uncover ancient masks and mysterious powers in this richly illustrated slot.',rating:'4.6',users:176},
    {id:'blazer-ra',name:'Blazer Ra',provider:'Pragmatic Play',img:'blazer-ra.webp',desc:'The sun god calls: discover an ancient Egyptian world of bright rewards.',rating:'4.8',users:205},
    {id:'great-pigby',name:'The Great Pigby',provider:'Megaways',img:'great-pigby.webp',desc:'A charming storybook adventure with a very lucky little pig.',rating:'4.7',users:298},
    {id:'aztecon',name:'Aztecon: Ghost Cluster',provider:'Evoplay',img:'aztecon.webp',desc:'Explore a lost jungle temple and uncover the secrets hidden within.',rating:'4.9',users:187},
    {id:'captain-glum',name:'Captain Glum: Pirate Hunter',provider:'Pragmatic Play',img:'captain-glum.webp',desc:'Set sail on a high-seas adventure in pursuit of a legendary pirate bounty.',rating:'4.7',users:263},
    {id:'dog-house',name:'The Dog House Multihold',provider:'Pragmatic Play',img:'dog-house.webp',desc:'A playful canine adventure with big personality and bonus-packed action.',rating:'4.8',users:334},
    {id:'buffalo-5',name:'Buffalo 5',provider:'Pragmatic Play',img:'buffalo-5.webp',desc:'Explore the wild frontier and discover a classic slot packed with nature.',rating:'4.8',users:246},
    {id:'buster-bones',name:'Buster Bones',provider:'Evoplay',img:'buster-bones.webp',desc:'A bold western story with colorful characters and a treasure-filled trail.',rating:'4.6',users:212},
  ];
  games.forEach(game=>{game.rating='New';game.ratingCount=0;game.users=0;});
  let relatedGames = [
    {id:'cycle-luck',name:'Cycle of Luck',provider:'Evoplay',img:'cycle-luck.webp',desc:'Spin into a bright fantasy world where every turn can bring a lucky surprise.'},
    {id:'northern-temple',name:'Northern Temple',provider:'Evoplay',img:'northern-temple.webp',desc:'Discover an ancient temple and its hidden rewards in this wintry adventure.'},
    {id:'funny-hunting',name:'Funny Hunting',provider:'Evoplay',img:'funny-hunting.webp',desc:'A playful hunt through a colorful world full of cheerful characters.'},
    {id:'blessed-flame',name:'Blessed Flame',provider:'Evoplay',img:'blessed-flame.webp',desc:'Enter a magical realm of bright fire, mythical creatures and rewarding spins.'},
    {id:'lucky-crumbling',name:'Lucky Crumbling',provider:'Evoplay',img:'lucky-crumbling.webp',desc:'Find your way through a glowing arcade adventure and reveal lucky combinations.'},
    {id:'curse-pharaoh',name:'Curse of the Pharaoh',provider:'Evoplay',img:'curse-pharaoh.webp',desc:'Uncover the secrets of an ancient ruler in a treasure-filled desert.'},
    {id:'shadow-luxor',name:'Shadow of Luxor',provider:'Evoplay',img:'shadow-luxor.webp',desc:'Journey through the shadows of Luxor and search for a legendary prize.'}
  ];
  const demoGames = {
    'neon-dice': {title:'Neon Dice', image:'neon-dice.webp', desc:'Choose five numbers from a fresh set of 35 random values, sorted low to high.', caption:'35 NUMBERS · PICK 5', rule:'Pick five numbers from the 5 × 7 board. Each round has a 50% chance to match at least one pick for a bonus. Winners glow green; missed picks turn red. Bonus size depends on the number of matches.'},
    'double-dice': {title:'Double Dice', image:'double-dice.webp', desc:'Pick five values on a freshly randomized 5 × 7 board, sorted in counting order.', caption:'5 × 7 NUMBER DRAW', rule:'Pick five numbers from the 5 × 7 board. Each round has a 50% chance to match at least one pick for a bonus. Winners glow green; missed picks turn red. Bonus size depends on the number of matches.'},
    'lucky-five': {title:'Lucky Five', image:'lucky-five.webp', desc:'A number-pick challenge: choose five sorted cells and watch the draw reveal.', caption:'CHOOSE 5 · 50% BONUS CHANCE', rule:'Pick five numbers from the 5 × 7 board. Each round has a 50% chance to match at least one pick for a bonus. Winners glow green; missed picks turn red. Bonus size depends on the number of matches.'},
    'plinko': {title:'Plinko', image:'plinko-board-thumb.jpg', desc:'Drop one ball for every 5 diamonds through 78 pegs. Green multipliers pay; red pockets lose that ball’s stake.', caption:'78 PEGS · 50% WIN CHANCE PER BALL', rule:'Every 5 diamonds buys one ball. Each ball takes 12 independent left/right bounces through 78 pegs. Green pockets return the 5-diamond stake multiplied by the pocket value; red 0× pockets return nothing. Exactly 50% of individual paths land green.'}
  };
  let allDetailGames = [...games, ...relatedGames];
  let catalogGames = [...allDetailGames];
  let homepageSections = [];
  let newGameIds = new Set(relatedGames.map(game=>game.id));
  let popularGameIds = new Set([...catalogGames].sort((a,b)=>(b.users||0)-(a.users||0)).slice(0,10).map(game=>game.id));
  let catalogFilterLabels = {all:'All games',popular:'Popular',playing:'Playing Right Now',new:'New',slots:'Arcade games',pragmatic:'Pragmatic Play',evoplay:'Evoplay',other:'More providers'};
  let catalogCategoryFilters = {};
  let catalogCategories = [];
  let withdrawalMinimum = 1000000;
  let withdrawalWalletState={approvedNetwork:'',approvedAddress:'',pending:null,latest:null,loaded:false};
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  function cleanPathForRoute(url){
    if(typeof url!=='string'||!url.startsWith('#'))return url;
    const route=url.slice(1).replace(/^\/+/, '');
    if(route==='home')return '/';
    if(route==='ranks')return '/rankings';
    return `/${route}`;
  }
  for(const method of ['pushState','replaceState']){
    const native=history[method].bind(history);
    history[method]=function(state,title,url){return native(state,title,cleanPathForRoute(url));};
  }
  function appHashForPath(pathname){
    const path=String(pathname||'/').replace(/\/+$/,'')||'/';
    if(path==='/'||path==='/home')return '#home';
    if(path==='/rankings'||path==='/ranks')return '#ranks';
    return path.startsWith('/')?`#${path.slice(1)}`:'';
  }
  function legacyHashPath(hash){
    const route=String(hash||'').replace(/^#/,'');
    if(!route||route==='premiumDiamond'||route==='dieIcon')return '';
    if(route==='home')return '/';
    if(route==='ranks')return '/rankings';
    if(/^(?:games(?:\/[a-z0-9-]+)?|favorites|refer|vip|profile|messages|news|about|support|exchange|achievements|transactions|daily|vip-games|find-friends|game\/[^/]+|leaderboard-game\/[^/]+\/[^/]+|player\/[^/]+|play\/[a-z0-9-]+|room\/[a-z0-9-]+)$/i.test(route))return `/${route}`;
    return '';
  }
  // Save an invite before legacy URL cleanup or the guest auth redirect removes the query.
  try { const code=new URL(location.href).searchParams.get('ref'); if(code&&/^KIKA-[A-F0-9]{8}$/i.test(code))sessionStorage.setItem('kikabet-pending-referral-v1',code.toUpperCase()); } catch(e) {}
  const initialCleanPath=legacyHashPath(location.hash);
  if(initialCleanPath)history.replaceState(history.state,'',initialCleanPath);
  const publicPlayerView = $('#publicPlayerView'), dailyView = $('#dailyView'), homeView = $('#homeView'), gamesView = $('#gamesView'), detailView = $('#detailView'), aboutView = $('#aboutView'), exchangeView = $('#exchangeView'), referView = $('#referView'), newsView = $('#newsView'), profileView = $('#profileView'), messagesView = $('#messagesView'), friendDirectoryView = $('#friendDirectoryView'), achievementsView = $('#achievementsView'), transactionHistoryView = $('#transactionHistoryView'), rankView = $('#rankView'), vipView = $('#vipView'), supportView = $('#supportView'), vipRoomPage = $('#vipRoomPage'), demoGameView = $('#demoGameView'), search = $('#gameSearch');
  const workspace = $('.workspace'), chatPanel = $('#chatPanel'), mobileChatToggle = $('#mobileChatToggle');
  const WALLET_MIGRATED_KEY='kikabet-sample-wallet-migrated-v1', TRANSFERS_KEY='kikabet-diamond-transfers-v1', LEVEL_NEWS_KEY='kikabet-level-news-v1', WITHDRAWAL_REQUESTS_KEY='kikabet-withdrawal-requests-v1', FAVORITES_KEY='kikabet-favorite-games-v1';
  const REFERRAL_LEGACY_KEY='kikabet-referral-code-v1', REFERRAL_PENDING_KEY='kikabet-pending-referral-v1', REFERRAL_REWARD_DIAMONDS=100, REFERRAL_DELAY_MS=10*60*1000;
  const WALLET_KEY='kikabet-sample-wallet-v2', ROOM_DEPOSITS_KEY='kikabet-room-deposits-v1', ROOM_BADGES_KEY='kikabet-room-badges-v1', ROOM_OWNERSHIP_KEY='kikabet-room-ownership-v1', ROOM_CLAIMS_KEY='kikabet-room-claims-v1', MESSAGES_KEY='kikabet-private-messages-v1', MESSAGES_READ_KEY='kikabet-private-message-reads-v1', AUTH_USERS_KEY='kikabet-demo-users-v1', AUTH_SESSION_KEY='kikabet-demo-session-v1', GAME_STAY_KEY='kikabet-game-stay-earnings-v1', GAME_STAY_REWARD=5, GAME_STAY_INTERVAL_MS=3*60*1000, ROOM_LOCK_MS=24*60*60*1000, DEFAULT_DEMO_BALANCE=100, MAX_DEMO_BALANCE=100000000000000, MIN_WITHDRAWAL_COINS=1000000, NEWS_PAGE_SIZE=10, FAVORITES_PAGE_SIZE=40, INITIATOR_MESSAGE_LIMIT=3, USD_PER_COIN=1/2000;
  let currentUser=loadSessionUser(), pendingRoute=null, authPromptTimeout=null, transactionPage=1, newsPage=1, favoritesPage=1, favoritesMode=false, transactionReturnView='profile';
  if(currentUser)await window.kikaHydrateAccountState?.(currentUser.id,currentUser.passwordSalt,currentUser.passwordHash);
  const TRANSFER_PAGE_SIZE=10, CATALOG_PAGE_SIZE=40;
  const DIAMOND_PACK_RECORDS_KEY='kikabet-diamond-pack-records-v1',DIAMOND_PACK_LIMIT=10;
  const DIAMOND_PACKS={starter:{id:'starter',name:'Get started',diamonds:2000,price:1},popular:{id:'popular',name:'Member favourite',diamonds:10000,price:5},max:{id:'max',name:'Big reserve',diamonds:30000,price:15}};
  const ADMIN_SKRILL_ACCOUNT=String(window.KIKABET_CONFIG?.skrillAccount||'').trim();
  let selectedDiamondPackId=null;
  const DAILY_STREAK_KEY='kikabet-daily-diamond-streak-v1',DAILY_STREAK_REWARDS=[10,20,30,40,60,80,100];
  let dailyRewardBackendConnected=false,dailyRewardLocalFallback=false,dailyRewardRequestBusy=false,dailyRewardStatusCache=null,pendingVipRoomPurchaseId=null,publicPlayerBackId=null;
  let demoBalance=loadDemoBalance(), activeDemoGame='neon-dice', demoReturnView='vip', demoHistory=[];
  const PLINKO_ROWS=12, PLINKO_UNIT_STAKE=5, PLINKO_BATCH_SIZE=10, PLINKO_MULTIPLIERS=[0,1.1,0,1.5,0,2,0,3,0,2,0,1.1,0];
  const DICE_BONUS_PERCENT=[0,4,28,52,76,100];
  const VIP_ROOM_DETAILS={
    'Aurora Club Room':{id:'aurora-lounge',fee:3000,rate:2,challengeLevels:1,badge:'Aurora Halo',theme:'aurora',category:'AURORA · VIP CLUB ROOM',description:'A celestial VIP Club Room with member tables and 2% sample-diamond profit every 24 hours.',welcome:'Welcome to your private Aurora Club Room.',perks:['Aurora VIP nameplate and profile halo','Members-only social table preview','Priority place in the Club Room chat queue']},
    'Onyx Club Room':{id:'onyx-suite',fee:9000,rate:5,challengeLevels:2,badge:'Onyx Crest',theme:'onyx',category:'ONYX · VIP CLUB ROOM',description:'A polished VIP Club Room with members-only seating and 5% sample-diamond profit every 24 hours.',welcome:'Your private Onyx Club Room is ready.',perks:['Onyx profile frame and Club Room badge','Private table preview for members','Priority host welcome and seat request']},
    'Emerald Club Room':{id:'emerald-hall',fee:30000,rate:10,challengeLevels:4,badge:'Emerald Crown',theme:'emerald',category:'EMERALD · VIP CLUB ROOM',description:'The signature VIP Club Room with curated member previews and 10% sample-diamond profit every 24 hours.',welcome:'Welcome to the signature Emerald Club Room.',perks:['Emerald entry flourish and animated badge preview','Members-first event and table invitations','Priority VIP support lane preview']}
  };
  let activeVipRoomId=null, roomVisitCopy='', roomDeposits=loadRoomState(ROOM_DEPOSITS_KEY), roomBadges=loadRoomBadges(), roomOwned=loadRoomOwnership(), roomClaims={}, activeMessagePeerId=null, ownTypingPeerId=null;
  let generalChatMessages=[],generalChatSignature=null,generalChatPollTimer=0,generalChatBusy=false,generalChatSending=false;
  let dicePicks=new Set(), diceNumberValues=[], diceBoardLocked=false, demoRoundBusy=false, plinkoStatusIsResult=false;
  const popularTrack = $('#popularTrack'), playingTrack = $('#playingTrack');
  let activeGame = games[0], activeCategory = 'All games', activeCatalogFilter = 'all', gameReturnView = 'home', showingAll = false, catalogPage=1, toastTimer, leaderboardPage=1, liveRankPage=1, leaderboardGameContextUserId=null;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function safeGameExternalURL(value){
    try{const u=new URL(String(value||''));const host=u.hostname.toLowerCase().replace(/^\[|\]$/g,'');if(u.protocol!=='https:'||u.username||u.password||host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||host.endsWith('.internal')||/^(10|127)\./.test(host)||/^169\.254\./.test(host)||/^192\.168\./.test(host)||/^172\.(1[6-9]|2\d|3[01])\./.test(host)||host==='::1')return '';return u.href;}catch{return '';}
  }
  function gameImageURL(value){const remote=safeGameExternalURL(value);return remote||`/assets/${encodeURIComponent(String(value||''))}`;}
  function gameEmbedURL(value){
    const safe=safeGameExternalURL(value);if(!safe)return '';
    try{const u=new URL(safe);if(['madkidgames.com','www.madkidgames.com'].includes(u.hostname.toLowerCase())&&/^\/game\/[a-z0-9-]+\/?$/i.test(u.pathname)){u.pathname=u.pathname.replace(/^\/game\//i,'/full/');u.search='';u.hash='';}return u.href;}catch{return safe;}
  }
  function iframeSourceFromEmbed(value){
    const source=String(value||'').replace(/\\([<>])/g,'$1'),match=source.match(/<iframe\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    let url=(match?.[1]||match?.[2]||match?.[3]||'').trim(),markdown=url.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/i);
    if(markdown)url=markdown[2];return safeGameExternalURL(url);
  }
  function updateGameSEO(game){
    if(!game)return;
    const title=game.seoTitle||`${game.name} – Play Free Online | HyperPlay Arcade`,plain=document.createElement('div');plain.innerHTML=game.desc||'';
    const description=(game.seoDescription||plain.textContent||`${game.name} by ${game.provider}. Explore this game in the HyperPlay-Arcade library.`).replace(/\s+/g,' ').trim().slice(0,160);
    document.title=title;const meta=$('meta[name="description"]'),keywords=$('meta[name="keywords"]'),ogTitle=$('meta[property="og:title"]'),ogDescription=$('meta[property="og:description"]'),canonical=$('#canonicalUrl');
    if(meta)meta.content=description;if(keywords)keywords.content=game.seoKeywords||'';if(ogTitle)ogTitle.content=title;if(ogDescription)ogDescription.content=description;
    if(canonical)canonical.href=`${location.origin}/game/${encodeURIComponent(game.slug||game.id)}`;
  }
  function safeRichHTML(value){
    const source=String(value||'');if(!source)return '';
    const doc=new DOMParser().parseFromString(`<div>${source}</div>`,'text/html'),root=doc.body.firstElementChild,allowed=new Set(['P','DIV','BR','H2','H3','H4','B','STRONG','I','EM','U','UL','OL','LI','BLOCKQUOTE','A','SPAN','FONT','IMG','VIDEO','SOURCE']);
    const walk=node=>{
      if(node.nodeType===Node.TEXT_NODE)return doc.createTextNode(node.nodeValue||'');
      if(node.nodeType!==Node.ELEMENT_NODE)return doc.createDocumentFragment();
      const original=node.tagName;
      if(!allowed.has(original)){const fragment=doc.createDocumentFragment();for(const child of [...node.childNodes])fragment.append(walk(child));return fragment;}
      const tag=original==='DIV'?'P':original==='FONT'?'SPAN':original.toLowerCase(),out=doc.createElement(tag);
      if(tag==='a'){const href=safeGameExternalURL(node.getAttribute('href'));if(href){out.href=href;out.target='_blank';out.rel='noopener noreferrer';}}
      if(tag==='img'||tag==='video'||tag==='source'){
        const src=safeGameExternalURL(node.getAttribute('src'));if(!src)return doc.createDocumentFragment();out.src=src;
        if(tag==='img')out.alt=(node.getAttribute('alt')||'').slice(0,180);
        if(tag==='video'){out.controls=true;out.playsInline=true;}
      }
      const styles=[];
      for(const part of (node.getAttribute('style')||'').split(';')){
        const index=part.indexOf(':');if(index<0)continue;
        const name=part.slice(0,index).trim().toLowerCase(),v=part.slice(index+1).trim();
        if(name==='text-align'&&['left','center','right','justify'].includes(v.toLowerCase()))styles.push(`${name}:${v.toLowerCase()}`);
        else if((name==='color'||name==='background-color')&&/^(#[0-9a-f]{3,8}|rgba?\([\d.%\s,/-]+\)|hsla?\([\d.%\s,/-]+\))$/i.test(v))styles.push(`${name}:${v}`);
      }
      if(original==='FONT'&&node.getAttribute('color')&&/^#[0-9a-f]{3,8}$/i.test(node.getAttribute('color')))styles.push(`color:${node.getAttribute('color')}`);
      if(styles.length)out.setAttribute('style',styles.join(';'));
      for(const child of [...node.childNodes])out.append(walk(child));
      return out;
    };
    const clean=doc.createDocumentFragment();for(const child of [...root.childNodes])clean.append(walk(child));
    const box=doc.createElement('div');box.append(clean);return box.innerHTML;
  }
  async function loadServerCatalog(){
    try{
      const response=await fetch('/api/public/catalog');if(!response.ok)return;
      const data=await response.json();if(!Array.isArray(data.games)||!Array.isArray(data.categories))return;
      const previousId=activeGame?.id;
      const clean=data.games.filter(g=>g&&typeof g.id==='string'&&typeof g.name==='string'&&typeof g.img==='string');
      games=clean.filter(g=>!g.related);relatedGames=clean.filter(g=>g.related);
      allDetailGames=[...games,...relatedGames];catalogGames=[...allDetailGames];
      newGameIds=new Set(relatedGames.map(game=>game.id));popularGameIds=new Set([...catalogGames].sort((a,b)=>(b.users||0)-(a.users||0)).slice(0,10).map(game=>game.id));
      homepageSections=Array.isArray(data.homepageSections)?data.homepageSections:[];
      catalogCategories=[...data.categories];
      catalogFilterLabels={all:'All games',popular:'Popular',playing:'Playing Right Now',new:'New',slots:'Arcade games',pragmatic:'Pragmatic Play',evoplay:'Evoplay',other:'More providers'};catalogCategoryFilters={};
      const host=$('.games-categories');if(host){$$('.server-category',host).forEach(el=>el.remove());for(const category of data.categories){if(['slots','arcade games'].includes(category.toLowerCase()))continue;const key='category-'+category.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');catalogCategoryFilters[key]=category;catalogFilterLabels[key]=category;const button=document.createElement('button');button.className='games-category server-category';button.type='button';button.dataset.catalogFilter=key;button.setAttribute('aria-pressed','false');button.textContent=category;host.append(button);}}
      for(const section of homepageSections)catalogFilterLabels[`home-${section.id}`]=section.title;
      const directHomeFilter=(location.hash.match(/^#games\/(home-[a-z0-9-]+)$/)||location.pathname.match(/^\/games\/(home-[a-z0-9-]+)\/?$/))?.[1];if(directHomeFilter&&catalogFilterLabels[directHomeFilter])activeCatalogFilter=directHomeFilter;
      if(activeCatalogFilter.startsWith('category-')&&!catalogCategoryFilters[activeCatalogFilter])activeCatalogFilter='all';
      activeGame=allDetailGames.find(g=>g.id===previousId)||games[0]||relatedGames[0];
      withdrawalMinimum=Number(data.withdrawalMinimum)||withdrawalMinimum;
      renderTracks();renderRelated();renderCatalog();renderLeaderboard();updateWithdrawalUI();if(!detailView.hidden)updateGameDetailStats(activeGame);
    }catch(error){/* Static-file preview keeps the bundled catalog. */}
  }
  async function apiPost(url,payload){
    const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(payload)});
    let data={};try{data=await response.json();}catch(ignore){}
    if(!response.ok){const error=new Error(data.error||'The local server request failed.');error.status=response.status;throw error;}return data;
  }
  async function refreshWithdrawalWalletStatus(populateForm=false){
    if(!currentUser?.id){withdrawalWalletState={approvedNetwork:'',approvedAddress:'',pending:null,latest:null,loaded:false};return null;}
    try{
      const result=await apiPost('/api/account/wallet/status',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash});
      const approved=result.approved||{};
      withdrawalWalletState={approvedNetwork:approved.network||'',approvedAddress:approved.address||'',pending:result.pending||null,latest:result.latest||null,loaded:true};
      currentUser={...currentUser,usdtNetwork:withdrawalWalletState.approvedNetwork,usdtAddress:withdrawalWalletState.approvedAddress};
      saveUsers(loadUsers().map(user=>user.id===currentUser.id?currentUser:user));
      if(populateForm){
        const candidate=withdrawalWalletState.pending||{network:withdrawalWalletState.approvedNetwork,address:withdrawalWalletState.approvedAddress};
        $('#accountUsdtNetwork').value=candidate.network||'';$('#accountUsdtAddress').value=candidate.address||'';
      }
      const note=$('#withdrawalAddressRequestStatus');
      if(note)note.textContent=withdrawalWalletState.pending
        ?`Address change pending admin review. The approved wallet stays active until the new address is approved. Request ${withdrawalWalletState.pending.id}.`
        :withdrawalWalletState.latest?.status==='rejected'
          ?`The latest wallet change was rejected${withdrawalWalletState.latest.admin_note?`: ${withdrawalWalletState.latest.admin_note}`:''}. ${withdrawalWalletState.approvedAddress?`Your approved ${withdrawalWalletState.approvedNetwork} wallet remains active.`:'No wallet is currently approved.'}`
          :withdrawalWalletState.approvedAddress
            ?`Approved wallet: ${withdrawalWalletState.approvedNetwork}. Changes need admin approval before the new address can be used.`
            :'No approved withdrawal wallet. Save an address to send it for admin review.';
      updateWithdrawalUI();
      return result;
    }catch(error){
      withdrawalWalletState={approvedNetwork:'',approvedAddress:'',pending:null,latest:null,loaded:false};
      const note=$('#withdrawalAddressRequestStatus');if(note)note.textContent='Could not verify wallet approval with the server. Reconnect and try again.';
      updateWithdrawalUI();
      throw error;
    }
  }
  function rebindLocalUser(user,oldId){
    const newId=user.id;if(!newId||newId===oldId)return;
    const users=loadUsers().filter(item=>item.id!==oldId&&item.id!==newId);users.push({...user});
    if(!saveUsers(users))throw new Error('Could not save the recovered account in this browser.');
    try{sessionStorage.setItem(AUTH_SESSION_KEY,newId);}catch(ignore){}
    try{
      const keys=Array.from({length:localStorage.length},(_,index)=>localStorage.key(index)).filter(key=>key&&(key.endsWith(`:${oldId}`)||key.endsWith(`_${oldId}`)));
      for(const key of keys){const next=`${key.slice(0,-oldId.length)}${newId}`;if(localStorage.getItem(next)===null)localStorage.setItem(next,localStorage.getItem(key));localStorage.removeItem(key);}
    }catch(ignore){}
    Object.assign(user,users[users.length-1]);
  }
  async function syncServerAccount(user=currentUser,password=''){
    if(!user?.id||!user?.username)return null;
    const {passwordSalt,passwordHash,...profile}=user;let result;
    const walletAtSyncStart=readWallet(user.id);
    try{result=await apiPost('/api/account/sync',{id:user.id,username:user.username,name:user.name||'',email:user.email||'',diamonds:walletAtSyncStart,passwordSalt,passwordHash,profile});}
    catch(error){
      if(error.status===403&&/deleted by an admin/i.test(error.message)){removeDeletedLocalAccount(user.id);throw error;}
      if(error.status!==409||!password)throw error;
      try{result=await apiPost('/api/account/recover',{username:user.username,password});}
      catch(recoveryError){
        if(recoveryError.status===401)recoveryError.message='This username already belongs to a server account, but the password did not match. Sign in with that account’s original password or ask the admin to resolve the duplicate.';
        throw recoveryError;
      }
      const oldId=user.id;
      if(result.id!==oldId){
        user.id=result.id;user.username=result.username||user.username;user.name=result.name||user.name;user.email=result.email||user.email;
        user.passwordSalt=result.passwordSalt;user.passwordHash=await hashPassword(password,result.passwordSalt);
        rebindLocalUser(user,oldId);
      }
    }
    const balance=parseWallet(result.diamonds),localNow=parseWallet(localStorage.getItem(walletKey(user.id)));
    if(balance!==null&&(localNow===walletAtSyncStart||localNow===null)){try{localStorage.setItem(walletKey(user.id),String(balance));}catch(ignore){}if(currentUser?.id===user.id){demoBalance=balance;updateWalletUI();}}
    return result;
  }
  async function refreshServerRecords(){
    if(!currentUser?.id)return;
    try{
      const response=await fetch(`/api/account/records?id=${encodeURIComponent(currentUser.id)}`,{cache:'no-store'});if(!response.ok)return;
      const result=await response.json();
      syncServerWalletCredits(result.walletCredits||[],currentUser.id);
      const purchases=(result.purchases||[]).map(x=>({...x,recordId:x.id,packId:x.packId||'starter',at:x.at}));
      const withdrawals=(result.withdrawals||[]).map(x=>({...x,recordId:x.id,at:x.at}));
      localStorage.setItem(diamondPackRecordsKey(currentUser.id),JSON.stringify(purchases));
      localStorage.setItem(withdrawalRequestsStorageKey(),JSON.stringify(withdrawals));
      renderDiamondPackUsage();renderTransferHistory();renderTransactionHistory();renderWithdrawalStatus();
      await refreshServerTransfers(currentUser);
    }catch(error){/* Local-only preview remains usable if the server is unavailable. */}
  }
  function favoriteStorageKey(userId=currentUser&&currentUser.id){return `${FAVORITES_KEY}:${userId||'guest'}`;}
  function loadFavoriteIds(){try{const ids=JSON.parse(localStorage.getItem(favoriteStorageKey())||'[]');return Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'&&allDetailGames.some(game=>game.id===id)))]:[];}catch(e){return [];}}
  function isFavorite(gameId){return loadFavoriteIds().includes(gameId);}
  function saveFavoriteIds(ids){try{localStorage.setItem(favoriteStorageKey(),JSON.stringify([...new Set(ids)]));return true;}catch(e){return false;}}
  function syncFavoriteButtons(){
    $$('[data-favorite-game]').forEach(button=>{const active=isFavorite(button.dataset.favoriteGame),game=allDetailGames.find(item=>item.id===button.dataset.favoriteGame);button.classList.toggle('is-favorite',active);button.classList.toggle('favorited',active);button.setAttribute('aria-pressed',String(active));if(button.classList.contains('game-card-favorite')){button.textContent=active?'♥':'♡';button.setAttribute('aria-label',`${active?'Remove':'Add'} ${game?.name||'game'} ${active?'from':'to'} favorites`);}else if(button.classList.contains('catalog-hover-heart')){button.textContent=active?'♥':'♡';button.setAttribute('aria-label',`${active?'Remove':'Add'} ${game?.name||'game'} ${active?'from':'to'} favorites`);}});
    const detail=$('#favoriteDetail');if(detail&&activeGame){const active=isFavorite(activeGame.id);detail.classList.toggle('favorited',active);detail.innerHTML=active?'<span>♥</span> Added to favorites':'<span>♡</span> Add to favorites';}
  }
  function toggleFavorite(gameId){
    const ids=loadFavoriteIds(),exists=ids.includes(gameId),next=exists?ids.filter(id=>id!==gameId):[...ids,gameId];
    if(!saveFavoriteIds(next)){showToast('Could not save favorites in this browser.');return;}
    syncFavoriteButtons();if(favoritesMode)renderFavorites();
    const game=allDetailGames.find(item=>item.id===gameId);showToast(exists?`${game?.name||'Game'} removed from Favorites.`:`${game?.name||'Game'} added to Favorites.`);
  }
  function loadUsers(){
    try{const users=JSON.parse(localStorage.getItem(AUTH_USERS_KEY)||'[]');return Array.isArray(users)?users.filter(user=>user&&typeof user.username==='string'&&typeof user.passwordHash==='string'):[];}catch(e){return [];}
  }
  function saveUsers(users){try{localStorage.setItem(AUTH_USERS_KEY,JSON.stringify(users));return true;}catch(e){return false;}}
  function removeDeletedLocalAccount(userId){if(!userId)return;try{const deleted=loadUsers().find(user=>user.id===userId)||(currentUser?.id===userId?currentUser:null),identities=[deleted?.email,deleted?.username].map(normalizeIdentity).filter(Boolean);saveUsers(loadUsers().filter(user=>user.id!==userId));if(sessionStorage.getItem(AUTH_SESSION_KEY)===userId)sessionStorage.removeItem(AUTH_SESSION_KEY);const keys=Array.from({length:localStorage.length},(_,index)=>localStorage.key(index)).filter(key=>key&&key!==AUTH_USERS_KEY&&(key.endsWith(`:${userId}`)||identities.some(identity=>key.endsWith(`:account:${identity}`))));for(const key of keys)localStorage.removeItem(key);for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith(`${MESSAGES_KEY}:`))continue;try{const messages=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(messages))localStorage.setItem(key,JSON.stringify(messages.filter(message=>message?.from!==userId&&message?.to!==userId)));}catch(ignore){}}}catch(ignore){}if(currentUser?.id===userId){currentUser=null;refreshWalletForUser();reloadRoomFeatureState();updateAuthUI();}}
  function loadSessionUser(){
    try{const id=sessionStorage.getItem(AUTH_SESSION_KEY);return id?loadUsers().find(user=>user.id===id)||null:null;}catch(e){return null;}
  }
  function bytesToHex(bytes){return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');}
  function hexToBytes(hex){return new Uint8Array(String(hex).match(/.{1,2}/g)?.map(pair=>parseInt(pair,16))||[]);}
  function randomHex(length=16){const bytes=new Uint8Array(length);crypto.getRandomValues(bytes);return bytesToHex(bytes);}
  async function hashPassword(password,salt){
    if(!window.crypto?.subtle)throw new Error('Secure password hashing is unavailable in this browser. Open this prototype on localhost or HTTPS.');
    const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:hexToBytes(salt),iterations:150000,hash:'SHA-256'},material,256);
    return bytesToHex(bits);
  }
  function normalizeIdentity(value){return String(value||'').trim().toLowerCase();}
  function walletKey(userId){return userId?`${WALLET_KEY}:${userId}`:WALLET_KEY;}
  function parseWallet(raw){
    if(raw===null||raw===undefined)return null;
    const n=Number(raw);
    return Number.isFinite(n)&&n>=0&&n<=MAX_DEMO_BALANCE&&Math.abs(n*100-Math.round(n*100))<0.01?Math.round(n*100)/100:null;
  }
  // Every account has its own wallet. The first account to sign in inherits the old shared wallet once.
  function readWallet(userId){
    try{
      const own=parseWallet(localStorage.getItem(walletKey(userId)));
      if(own!==null||!userId)return own===null?DEFAULT_DEMO_BALANCE:own;
      let start=DEFAULT_DEMO_BALANCE;
      if(!localStorage.getItem(WALLET_MIGRATED_KEY)){
        const legacy=parseWallet(localStorage.getItem(WALLET_KEY));
        if(legacy!==null)start=legacy;
        localStorage.setItem(WALLET_MIGRATED_KEY,userId);
      }
      localStorage.setItem(walletKey(userId),String(start));
      return start;
    }catch(e){return DEFAULT_DEMO_BALANCE;}
  }
  function loadDemoBalance(){return readWallet(currentUser&&currentUser.id);}
  function refreshWalletForUser(){demoBalance=loadDemoBalance();updateWalletUI();}
  const formatCoins=n=>(Math.max(0,Math.round(n*100)/100)).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
  function updateWalletUI(){
    const formatted=formatCoins(demoBalance);
    $('#balanceDisplay').textContent=formatted;
    $('#balanceButton').setAttribute('aria-label',`${formatted} sample diamonds — open wallet`);
    $$('[data-wallet-balance]').forEach(el=>el.textContent=formatted);
    const available=$('#exchangeBalanceDisplay'); if(available) available.textContent=formatted;
    const readonlyAmount=$('#coinAmountDisplay');if(readonlyAmount)readonlyAmount.textContent=formatted;
    const usdEstimate=$('#usdAmount');if(usdEstimate)usdEstimate.textContent=formatUSD(demoBalance*USD_PER_COIN);
    const amount=$('#withdrawalAmount');if(amount){amount.max=String(Math.floor(demoBalance));if(Number(amount.value)>Math.floor(demoBalance))amount.value='';}
    if(!demoGameView.hidden) updateDemoBetControls();
    if(!vipRoomPage.hidden) updateVipRoomPage();
    updateWithdrawalUI();
  }
  function saveDemoBalance(syncServer=true){
    demoBalance=Math.max(0,Math.round(demoBalance*100)/100);
    const userId=currentUser&&currentUser.id,key=walletKey(userId);let previous=null;
    try{previous=parseWallet(localStorage.getItem(key));localStorage.setItem(key,String(demoBalance));}catch(e){}
    updateWalletUI();
    if(syncServer&&userId&&previous!==null){const sent=demoBalance;apiPost('/api/account/balance',{id:userId,expected:previous,diamonds:sent,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash}).then(result=>{const current=parseWallet(localStorage.getItem(key));if(current===sent&&Number.isFinite(Number(result.diamonds))){localStorage.setItem(key,String(result.diamonds));demoBalance=Number(result.diamonds);updateWalletUI();}}).catch(error=>{if(error.status===403){showToast('This account is blocked by an administrator.');}});}
  }
  function setLocalWalletBalance(userId,balance){const parsed=parseWallet(balance);if(parsed===null)return false;try{localStorage.setItem(walletKey(userId),String(parsed));}catch(e){return false;}if(currentUser?.id===userId){demoBalance=parsed;updateWalletUI();}return true;}

  const CHALLENGE_STORAGE_KEY='kikabet-diamond-challenges-v1';
  const PROFILE_REWARD_EVENTS_KEY='kikabet-profile-reward-events-v1';
  const STARTER_AVATAR='assets/challenge-avatars/avatar-starter.webp';
  const CHALLENGE_NAMES=['Diamond Starter', 'Crystal Scout', 'Spark Collector', 'Bright Beginner', 'Gem Seeker', 'Sapphire Strider', 'Golden Prospect', 'Aurora Chaser', 'Astral Adventurer', 'Celestial Explorer', 'Opal Wayfinder', 'Prism Pathfinder', 'Radiant Runner', 'Moonstone Maven', 'Starlight Seeker', 'Comet Collector', 'Nova Navigator', 'Lunar Vanguard', 'Orbit Pioneer', 'Nebula Nomad', 'Quartz Adept', 'Jade Trailblazer', 'Topaz Tactician', 'Amethyst Voyager', 'Solar Pathfinder', 'Meteor Marshal', 'Aurora Architect', 'Cosmic Cartographer', 'Stellar Strategist', 'Orbit Guardian', 'Velvet Vanguard', 'Ruby Ranger', 'Prism Captain', 'Eclipse Envoy', 'Celestial Keeper', 'Comet Commander', 'Radiant Sentinel', 'Nova Knight', 'Sapphire Guardian', 'Astral Warden', 'Golden Virtuoso', 'Crystal Champion', 'Moonlit Master', 'Solar Commander', 'Nebula Knight', 'Diamond Defender', 'Starlight Marshal', 'Eclipse Guardian', 'Orbit Overlord', 'Aurora Ace', 'Prism Conqueror', 'Jade Champion', 'Nova Sentinel', 'Cosmic Captain', 'Radiant Sovereign', 'Meteor Master', 'Celestial Vanguard', 'Astral Champion', 'Stellar Guardian', 'Diamond Luminary', 'Legendary Wayfinder', 'Eternal Pathfinder', 'Mythic Collector', 'Nebula Protector', 'Solar Luminary', 'Lunar Conqueror', 'Radiant Monarch', 'Prismatic Sovereign', 'Celestial Defender', 'Astral Legend', 'Eternal Starcaller', 'Cosmic Virtuoso', 'Nova Monarch', 'Sapphire Sovereign', 'Eclipse Champion', 'Starlight Emperor', 'Aurora Guardian', 'Diamond Ascendant', 'Celestial Commander', 'Infinite Luminary', 'Ascendant Pioneer', 'Mythic Warden', 'Eternal Champion', 'Cosmic Regent', 'Nova Sovereign', 'Stellar Emperor', 'Radiant Ascendant', 'Astral Monarch', 'Prism Eternal', 'Legendary Luminary', 'Heavenly Trailblazer', 'Infinite Guardian', 'Eclipse Sovereign', 'Celestial Paragon', 'Cosmic Ascendant', 'Eternal Regent', 'Diamond Legend', 'Astral Sovereign', 'Nova Eternal', 'Celestial Sovereign'];
  const CHALLENGE_REWARDS=[{'level': 10, 'title': 'Aurora Unicorn', 'image': 'assets/challenge-avatars/avatar-010.webp'}, {'level': 18, 'title': 'Golden Tiger', 'image': 'assets/challenge-avatars/avatar-018.webp'}, {'level': 26, 'title': 'Violet Hare', 'image': 'assets/challenge-avatars/avatar-026.webp'}, {'level': 34, 'title': 'Crowned Lion', 'image': 'assets/challenge-avatars/avatar-034.webp'}, {'level': 42, 'title': 'Emerald Lion', 'image': 'assets/challenge-avatars/avatar-042.webp'}, {'level': 50, 'title': 'Regal Lion', 'image': 'assets/challenge-avatars/avatar-050.webp'}, {'level': 58, 'title': 'Lionheart', 'image': 'assets/challenge-avatars/avatar-058.webp'}, {'level': 66, 'title': 'Nebula Drake', 'image': 'assets/challenge-avatars/avatar-066.webp'}, {'level': 74, 'title': 'Astral Dragon', 'image': 'assets/challenge-avatars/avatar-074.webp'}, {'level': 82, 'title': 'Solar Dragon', 'image': 'assets/challenge-avatars/avatar-082.webp'}, {'level': 90, 'title': 'Celestial Dragon', 'image': 'assets/challenge-avatars/avatar-090.webp'}, {'level': 95, 'title': 'Prismatic Fox', 'image': 'assets/challenge-avatars/avatar-095.webp'}, {'level': 100, 'title': 'Celestial Wolf', 'image': 'assets/challenge-avatars/avatar-100.webp'}];
  const ROOM_CHARACTERS=[1,2,3,4,5,6,7].map(n=>({title:['Genesis Ape','Neon Ape','Golden Ape','Cosmic Ape','Royal Ape','Shadow Ape','Diamond Ape'][n-1],image:`assets/nft-apes/ape-0${n}.webp`}));
  const challengeTarget=level=>250*level*(level+1);
  roomClaims=loadRoomClaims();
  function challengeVipStatus(wins){
    if(wins>=100)return 'Celestial Sovereign';
    if(wins>=90)return 'Celestial III';
    if(wins>=80)return 'Celestial II';
    if(wins>=70)return 'Celestial I';
    if(wins>=60)return 'Diamond III';
    if(wins>=50)return 'Diamond II';
    if(wins>=40)return 'Diamond I';
    if(wins>=30)return 'Platinum';
    if(wins>=20)return 'Gold';
    if(wins>=10)return 'Silver';
    if(wins>=1)return 'Bronze';
    return 'Starter';
  }
  function challengeStorageKey(userId=currentUser&&currentUser.id){return `${CHALLENGE_STORAGE_KEY}:${userId||'guest'}`;}
  function profileRewardStorageKey(userId=currentUser&&currentUser.id){return `${PROFILE_REWARD_EVENTS_KEY}:${userId||'guest'}`;}
  function challengeRewardAtOrBelow(level){return [...CHALLENGE_REWARDS].reverse().find(item=>item.level<=level)||null;}
  function loadProfileRewardState(userId=currentUser&&currentUser.id){
    try{
      const raw=JSON.parse(localStorage.getItem(profileRewardStorageKey(userId))||'null'),validImage=image=>typeof image==='string'&&/^assets\/(?:challenge-avatars|nft-apes)\/[a-z0-9-]+\.webp$/.test(image);
      return {
        events:Array.isArray(raw?.events)?raw.events.filter(item=>item&&typeof item.key==='string'&&['level','character'].includes(item.type)&&typeof item.title==='string'&&validImage(item.image)).slice(-300):[],
        consumed:Array.isArray(raw?.consumed)?[...new Set(raw.consumed.filter(key=>typeof key==='string'))].slice(-300):[]
      };
    }catch(e){return {events:[],consumed:[]};}
  }
  function saveProfileRewardState(state,userId=currentUser&&currentUser.id){
    try{localStorage.setItem(profileRewardStorageKey(userId),JSON.stringify(state));return true;}catch(e){return false;}
  }
  function queueProfileReward(event,userId=currentUser&&currentUser.id){
    if(!event||typeof event.key!=='string')return;
    const state=loadProfileRewardState(userId);
    if(state.consumed.includes(event.key)||state.events.some(item=>item.key===event.key))return;
    state.events.push({...event,at:Number(event.at)||Date.now()});
    state.events=state.events.slice(-300);
    saveProfileRewardState(state,userId);
  }
  function consumeLatestProfileReward(){
    const state=loadProfileRewardState();
    if(!state.events.length)return null;
    const latest=[...state.events].sort((a,b)=>Number(a.at)-Number(b.at)).at(-1);
    state.consumed=[...new Set([...state.consumed,...state.events.map(item=>item.key)])].slice(-300);
    state.events=[];
    return saveProfileRewardState(state)?latest:null;
  }
  function closeProfileReward(){
    const backdrop=$('#profileRewardBackdrop');
    if(backdrop)backdrop.hidden=true;
  }
  function maybeShowProfileReward(){
    if(!currentUser||profileView.hidden||currentUser.preferences?.rankUpAnimations===false)return;
    const event=consumeLatestProfileReward();
    if(!event)return;
    const backdrop=$('#profileRewardBackdrop');
    if(!backdrop)return;
    const isLevel=event.type==='level';
    $('#profileRewardEyebrow').textContent=isLevel?'MILESTONE ACHIEVED':'NEW CHARACTER';
    $('#profileRewardTitle').textContent=isLevel?'Level up!':'Character unlocked!';
    $('#profileRewardName').textContent=event.title;
    $('#profileRewardDetail').textContent=event.detail||'Your new achievement is now on your profile.';
    $('#profileRewardImage').src=event.image;
    $('#profileRewardImage').alt=event.title;
    backdrop.hidden=false;
    $('#profileRewardContinue').focus({preventScroll:true});
  }
  function defaultChallengeState(){return {stage:1,progress:0,totalEarned:0,rankPoints:0,roomVisits:0,avatar:STARTER_AVATAR,avatarName:'Space Pioneer',avatarUpdatedAt:0,challengeAvatar:'',challengeAvatarName:'',challengeAvatarAt:0,roomAvatar:'',roomAvatarName:'',roomAvatarAt:0,earnings:[],achievements:[],transferCreditsTotal:0,serverCreditsProcessed:[],walletProgressMigrated:false,starterBalanceCounted:false};}
  function applyChallengeEarning(state,amount,source='Diamond reward',at=Date.now(),player=currentUser,userId=player&&player.id){
    amount=Math.round((Number(amount)+1e-8)*100)/100;
    if(!Number.isFinite(amount)||amount<=0)return state;
    state.totalEarned=Math.round((Number(state.totalEarned||0)+amount+1e-8)*100)/100;
    state.earnings.push({at,amount,source:String(source).slice(0,48)});
    const cutoff=at-730*24*60*60*1000;
    state.earnings=state.earnings.filter(item=>item.at>=cutoff).slice(-1000);
    let remaining=amount;
    while(state.stage<=100&&remaining>0){
      const target=challengeTarget(state.stage),needed=Math.max(0,target-state.progress);
      if(remaining<needed){state.progress=Math.round((state.progress+remaining)*100)/100;remaining=0;break;}
      remaining=Math.round((remaining-needed)*100)/100;
      const completed=state.stage,reward=CHALLENGE_REWARDS.find(item=>item.level===completed),rankPoints=completed*100;
      state.rankPoints=(state.rankPoints||0)+rankPoints;
      if(reward){state.challengeAvatar=reward.image;state.challengeAvatarName=reward.title;state.challengeAvatarAt=at;state.avatar=reward.image;state.avatarName=reward.title;state.avatarUpdatedAt=at;}
      state.achievements.unshift({challenge:completed,title:CHALLENGE_NAMES[completed-1],earned:target,rankPoints,at,playerName:player?.name||player?.username||'Player',avatar:state.avatar,avatarName:state.avatarName});
      state.achievements=state.achievements.slice(0,100);
      queueProfileReward({key:`level:${completed}`,type:'level',title:reward?.title||CHALLENGE_NAMES[completed-1],detail:`Level ${completed} completed · ${CHALLENGE_NAMES[completed-1]}`,image:reward?.image||state.avatar,at},userId);
      state.stage=completed+1;
      state.progress=completed===100?target:0;
      if(completed===100)remaining=0;
    }
    return state;
  }
  function loadChallengeState(userId=currentUser&&currentUser.id){
    try{
      const raw=JSON.parse(localStorage.getItem(challengeStorageKey(userId))||'null');
      const currentBalance=userId?readWallet(userId):demoBalance,player=userId?loadUsers().find(user=>user.id===userId)||null:null;
      if(!raw||typeof raw!=='object'){
        const state=defaultChallengeState();
        const startingBalance=Math.round(Math.max(0,currentBalance)*100)/100;
        if(startingBalance>0)applyChallengeEarning(state,startingBalance,'Starting wallet balance',Date.now(),player,userId);
        state.transferCreditsTotal=receivedTransferCreditTotal(userId);
        state.walletProgressMigrated=true;
        state.starterBalanceCounted=true;
        saveChallengeState(state,userId);
        return state;
      }
      const stage=Math.max(1,Math.min(101,Math.floor(Number(raw.stage)||1)));
      const cap=challengeTarget(Math.min(stage,100));
      const earnings=Array.isArray(raw.earnings)?raw.earnings.filter(item=>item&&Number.isFinite(Number(item.at))&&Number(item.amount)>0).slice(-1000):[];
      const achievements=Array.isArray(raw.achievements)?raw.achievements.filter(item=>item&&Number(item.challenge)>=1&&Number(item.challenge)<=100&&Number.isFinite(Number(item.at))).slice(0,100):[];
      const legacyRankPoints=achievements.reduce((sum,item)=>sum+(Number(item.rankPoints)||Number(item.challenge)*100),0);
      const savedRankPoints=Number(raw.rankPoints);
      const validProfileAvatar=image=>typeof image==='string'&&/^assets\/(?:challenge-avatars|nft-apes)\/[a-z0-9-]+\.webp$/.test(image);
      const legacyAvatar=validProfileAvatar(raw.avatar)?raw.avatar:STARTER_AVATAR,legacyAvatarName=typeof raw.avatarName==='string'?raw.avatarName:'Space Pioneer';
      const challengeAvatar=validProfileAvatar(raw.challengeAvatar)?raw.challengeAvatar:(legacyAvatarName!=='Space Pioneer'?legacyAvatar:'');
      const challengeAvatarName=typeof raw.challengeAvatarName==='string'?raw.challengeAvatarName:(challengeAvatar?legacyAvatarName:'');
      const roomAvatar=validProfileAvatar(raw.roomAvatar)?raw.roomAvatar:'';
      const roomClaimsForUser=loadRoomClaims(userId),matchingRoomClaim=Object.values(roomClaimsForUser).find(item=>item.image===roomAvatar);
      const roomAvatarName=typeof raw.roomAvatarName==='string'&&raw.roomAvatarName?raw.roomAvatarName:(matchingRoomClaim?.title||'');
      const latestMatchingRewardAt=achievements.reduce((latest,item)=>CHALLENGE_REWARDS.some(reward=>reward.level===Number(item.challenge)&&reward.image===challengeAvatar)?Math.max(latest,Number(item.at)||0):latest,0);
      const roomClaimAt=Object.values(roomClaimsForUser).reduce((latest,item)=>item.image===roomAvatar?Math.max(latest,Number(item.claimedAt)||0):latest,0);
      const roomAvatarAt=Math.max(0,Number(raw.roomAvatarAt)||roomClaimAt||(roomAvatar?Date.now():0));
      const challengeAvatarAt=Math.max(0,Number(raw.challengeAvatarAt)||latestMatchingRewardAt||0);
      const savedAvatar=validProfileAvatar(raw.avatar)?raw.avatar:(challengeAvatar||roomAvatar||legacyAvatar);
      const savedAvatarName=typeof raw.avatarName==='string'&&raw.avatarName?raw.avatarName:(challengeAvatarName||(roomAvatar?roomAvatarName:legacyAvatarName));
      const roomPortraitIsLatest=!!roomAvatar&&roomAvatarAt>=challengeAvatarAt;
      const portrait=roomPortraitIsLatest?roomAvatar:(challengeAvatar||savedAvatar);
      const portraitName=roomPortraitIsLatest?roomAvatarName:(challengeAvatarName||savedAvatarName);
      const state={stage,progress:Math.round(Math.min(cap,Math.max(0,Number(raw.progress)||0))*100)/100,totalEarned:Math.max(0,Number(raw.totalEarned)||0),rankPoints:Number.isFinite(savedRankPoints)?Math.max(0,savedRankPoints):legacyRankPoints,roomVisits:Math.max(0,Math.floor(Number(raw.roomVisits)||0)),avatar:portrait,avatarName:portraitName||savedAvatarName,avatarUpdatedAt:Math.max(roomAvatarAt,challengeAvatarAt,Number(raw.avatarUpdatedAt)||0),challengeAvatar,challengeAvatarName,challengeAvatarAt,roomAvatar,roomAvatarName,roomAvatarAt,earnings,achievements,transferCreditsTotal:Math.max(0,Number(raw.transferCreditsTotal)||0),serverCreditsProcessed:Array.isArray(raw.serverCreditsProcessed)?[...new Set(raw.serverCreditsProcessed.filter(id=>typeof id==='string'))]:[],walletProgressMigrated:!!raw.walletProgressMigrated,starterBalanceCounted:!!raw.starterBalanceCounted};
      let changed=state.avatar!==raw.avatar||state.avatarName!==raw.avatarName||state.roomAvatarAt!==Number(raw.roomAvatarAt||0)||state.challengeAvatarAt!==Number(raw.challengeAvatarAt||0);
      if(!state.walletProgressMigrated){
        const hasChallengeHistory=state.totalEarned>0||state.earnings.length>0||state.achievements.length>0;
        const existingWalletIncrease=hasChallengeHistory?0:Math.round(Math.max(0,currentBalance-DEFAULT_DEMO_BALANCE)*100)/100;
        if(existingWalletIncrease>0)applyChallengeEarning(state,existingWalletIncrease,'Existing wallet balance',Date.now(),player,userId);
        state.walletProgressMigrated=true;
        changed=true;
      }
      if(!state.starterBalanceCounted){applyChallengeEarning(state,DEFAULT_DEMO_BALANCE,'Starter wallet diamonds',Date.now(),player,userId);state.starterBalanceCounted=true;changed=true;}
      if(changed)saveChallengeState(state,userId);
      return state;
    }catch(e){return defaultChallengeState();}
  }
  function levelNewsStorageKey(userId=currentUser&&currentUser.id){return `${LEVEL_NEWS_KEY}:${userId||'guest'}`;}
  function loadLevelNewsState(userId=currentUser&&currentUser.id){
    try{
      const raw=JSON.parse(localStorage.getItem(levelNewsStorageKey(userId))||'null');
      const items=Array.isArray(raw?.items)?raw.items.filter(item=>item&&Number.isInteger(Number(item.stage))&&Number(item.stage)>=1&&Number(item.stage)<=101&&Number.isFinite(new Date(Number(item.at)).getTime())).map(item=>({id:String(item.id||`${item.stage}-${item.at}`),stage:Number(item.stage),at:Number(item.at),read:!!item.read})).slice(-500):[];
      return {lastStage:Math.max(0,Math.min(101,Math.floor(Number(raw?.lastStage)||0))),items};
    }catch(e){return {lastStage:0,items:[]};}
  }
  function saveLevelNewsState(state,userId=currentUser&&currentUser.id){
    try{localStorage.setItem(levelNewsStorageKey(userId),JSON.stringify(state));}catch(e){}
  }
  function updateNewsBell(){
    const button=$('#notificationButton'),dot=$('#notificationUnread');
    if(!button||!dot)return;
    const unread=loadLevelNewsState().items.filter(item=>!item.read).length;
    dot.hidden=unread===0;
    button.setAttribute('aria-label',unread?`Notifications, ${unread} unread News item${unread===1?'':'s'}`:'Notifications — no unread News');
    button.title=unread?`${unread} unread News item${unread===1?'':'s'} — open News`:'Open News';
  }
  function appendLevelNews(state,stage,at=Date.now()){
    state.items.push({id:`level-${stage}-${at}-${Math.random().toString(36).slice(2,7)}`,stage,at,read:false});
  }
  function syncLevelNews(challengeState,userId=currentUser&&currentUser.id){
    if(!challengeState)return;
    const news=loadLevelNewsState(userId),stage=Math.max(1,Math.min(101,Math.floor(Number(challengeState.stage)||1)));
    if(news.lastStage===0){
      news.lastStage=stage;
      appendLevelNews(news,stage);
      newsPage=1;
      saveLevelNewsState(news,userId);
    }else if(stage>news.lastStage){
      for(let reached=news.lastStage+1;reached<=stage;reached++)appendLevelNews(news,reached);
      news.lastStage=stage;
      news.items=news.items.slice(-500);
      newsPage=1;
      saveLevelNewsState(news,userId);
    }else if(stage<news.lastStage){
      news.lastStage=stage;
      saveLevelNewsState(news,userId);
    }
    if(!currentUser||currentUser.id===userId){
      updateNewsBell();
      if(!newsView.hidden)renderLevelNews();
    }
  }
  function formatNewsDate(timestamp){
    const date=new Date(Number(timestamp));
    return Number.isFinite(date.getTime())?date.toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}):'Date unavailable';
  }
  function renderLevelNews(){
    const feed=$('#levelNewsFeed');
    if(!feed)return;
    const news=loadLevelNewsState();
    const items=[...news.items].sort((a,b)=>b.at-a.at||b.stage-a.stage);
    const pageCount=Math.max(1,Math.ceil(items.length/NEWS_PAGE_SIZE));
    newsPage=Math.max(1,Math.min(newsPage,pageCount));
    const count=$('#levelNewsCount'),pagination=$('#levelNewsPagination');
    if(count)count.textContent=`${items.length} ${items.length===1?'update':'updates'}`;
    if(!items.length){
      feed.innerHTML='<div class="level-news-empty"><span aria-hidden="true">✦</span><b>Your level updates will appear here</b><p>As you reach each new level, this feed will show the next challenge and its diamond requirement.</p></div>';
    }else{
      const start=(newsPage-1)*NEWS_PAGE_SIZE;
      feed.innerHTML=items.slice(start,start+NEWS_PAGE_SIZE).map(item=>{
        const completed=item.stage>=101,level=Math.min(item.stage,100),name=CHALLENGE_NAMES[level-1]||`Level ${level}`,next=level<100?level+1:null,nextName=next?CHALLENGE_NAMES[next-1]:'',target=next?challengeTarget(next):0;
        const heading=completed?'All 100 levels complete':`Level ${level} reached — ${next?`Level ${next} is next`:'final level'}`;
        const detail=completed?'You completed every diamond challenge. Congratulations on reaching the top.':next?`Your next milestone is Level ${next}: ${esc(nextName)}. The challenge target is ${formatCoins(target)} diamonds.`:`You are at the final level, ${esc(name)}. No further level is currently available.`;
        const date=new Date(item.at);
        return `<article class="level-news-card${item.read?'':' is-unread'}"><div class="level-news-card-top"><span class="news-status ${item.read?'upcoming':'live'}">${item.read?'LEVEL UPDATE':'NEW LEVEL'}</span><time datetime="${date.toISOString()}">${esc(formatNewsDate(item.at))}</time></div><div class="level-news-current"><span class="level-news-badge">LV ${level}</span><span><small>CURRENT LEVEL</small><b>${esc(name)}</b></span></div><h3>${esc(heading)}</h3><p>${detail}</p>${next?`<div class="level-news-next"><span>UP NEXT</span><b>Level ${next} · ${esc(nextName)}</b><small>${formatCoins(target)} diamonds required</small></div>`:'<div class="level-news-next is-complete"><span>MILESTONE</span><b>All challenge levels complete</b></div>'}</article>`;
      }).join('');
    }
    if(pagination){
      pagination.hidden=items.length<=NEWS_PAGE_SIZE;
      $('#levelNewsPageLabel').textContent=`Page ${newsPage} of ${pageCount}`;
      $('#levelNewsPrevious').disabled=newsPage<=1;
      $('#levelNewsNext').disabled=newsPage>=pageCount;
    }
  }
  function markLevelNewsRead(){
    const news=loadLevelNewsState();
    let changed=false;
    news.items.forEach(item=>{if(!item.read){item.read=true;changed=true;}});
    if(changed)saveLevelNewsState(news);
    updateNewsBell();
  }
  function saveChallengeState(state,userId=currentUser&&currentUser.id){
    try{localStorage.setItem(challengeStorageKey(userId),JSON.stringify(state));}catch(e){}
    syncLevelNews(state,userId);
    if(!currentUser||currentUser.id===userId)maybeShowProfileReward();
  }
  function recordVipRoomVisit(){const state=loadChallengeState();state.roomVisits=(state.roomVisits||0)+1;saveChallengeState(state);renderChallengeProfile();}
  function localDayKey(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
  function addDiamondEarning(amount,source='Diamond reward'){
    const state=loadChallengeState();
    applyChallengeEarning(state,amount,source);
    saveChallengeState(state);
    renderChallengeProfile();
  }
  function syncServerWalletCredits(credits,userId=currentUser&&currentUser.id){
    if(!userId||!Array.isArray(credits))return;
    const valid=credits.filter(item=>item&&typeof item.id==='string'&&Number.isFinite(Number(item.amount))&&Number(item.amount)>0);
    if(!valid.length)return;
    const player=loadUsers().find(user=>user.id===userId)||null,state=loadChallengeState(userId);
    const processed=new Set(state.serverCreditsProcessed||[]);
    const initialWalletAt=state.earnings.filter(item=>['Starting wallet balance','Existing wallet balance'].includes(item.source)).reduce((first,item)=>Math.min(first,Number(item.at)||Infinity),Infinity);
    let changed=false;
    valid.sort((a,b)=>Number(a.at||0)-Number(b.at||0)||String(a.id).localeCompare(String(b.id))).forEach(item=>{
      if(processed.has(item.id))return;
      processed.add(item.id);changed=true;
      // Old pack credits already present when the challenge wallet was first initialized are not counted twice.
      if(Number(item.at||0)<=initialWalletAt)return;
      applyChallengeEarning(state,Number(item.amount),item.source||'Diamond reward',Number(item.at)||Date.now(),player,userId);
    });
    if(changed){state.serverCreditsProcessed=[...processed];saveChallengeState(state,userId);if(currentUser?.id===userId)renderChallengeProfile();}
  }
  function formatChallengeDate(timestamp,withYear=false){
    const date=new Date(Number(timestamp));
    if(!Number.isFinite(date.getTime()))return 'Date unavailable';
    return date.toLocaleDateString(undefined,{month:'short',day:'numeric',...(withYear?{year:'numeric'}:{})});
  }
  function renderAchievement(item,full=false){
    const date=formatChallengeDate(item.at,full),challenge=Number(item.challenge),title=CHALLENGE_NAMES[challenge-1]||item.title||'Diamond challenge';
    const points=Number(item.rankPoints)||challenge*100;
    return `<article class="achievement-item ${full?'achievement-item-full':''}"><img class="achievement-portrait" src="${esc(item.avatar||STARTER_AVATAR)}" alt="${esc(item.avatarName||title)}" loading="lazy"/><span class="achievement-copy"><b>${esc(title)}</b><small>Challenge ${String(challenge).padStart(2,'0')} · ${formatCoins(Number(item.earned)||0)} diamonds · +${formatCoins(points)} RP</small>${full?`<small class="achievement-player">${esc(item.playerName||'Player')} · completed ${date}</small>`:''}</span><time datetime="${new Date(Number(item.at)).toISOString()}">${date}</time></article>`;
  }
  function renderChallengeProfile(){
    const state=loadChallengeState(),complete=state.stage>100,level=Math.min(state.stage,100),target=challengeTarget(level),progress=complete?target:Math.min(state.progress,target),pct=target?Math.min(100,progress/target*100):100;
    syncLevelNews(state);
    const currentName=complete?'All 100 challenges complete':CHALLENGE_NAMES[level-1];
    const avatar=state.avatar||STARTER_AVATAR,avatarName=state.avatarName||'Space Pioneer';
    const profileImage=$('#profileAvatarImage'),topImage=$('#avatarRewardImage');
    if(profileImage){profileImage.src=avatar;profileImage.alt=`${avatarName} avatar`;profileImage.hidden=!currentUser;}
    if(topImage){topImage.src=avatar;topImage.alt='';topImage.hidden=!currentUser;}
    const profileInitials=$('#profileAvatarInitials'),topInitials=$('#avatarInitials');
    if(profileInitials)profileInitials.hidden=!!currentUser;
    if(topInitials)topInitials.hidden=!!currentUser;
    const title=$('#challengeCurrentName'),badge=$('#challengeLevelBadge'),bar=$('#challengeProgressFill'),amount=$('#challengeProgressLabel'),targetLabel=$('#challengeTargetLabel'),portrait=$('#challengeAvatarName'),summary=$('#challengeCompletionNote'),total=$('#challengeTotalEarned');
    if(title)title.textContent=currentName;
    if(badge){badge.src=avatar;badge.alt=`${avatarName} avatar`;}
    const rankPoints=$('#profileRankPoints'),vipStatus=$('#profileVipStatus'),roomVisits=$('#profileLevel');
    if(rankPoints)rankPoints.textContent=formatCoins(state.rankPoints||0);
    if(vipStatus)vipStatus.textContent=challengeVipStatus(state.stage-1);
    const vipMemberRank=$('#vipMemberRank'),previewRank=$('#vipPreviewRank'),previewAvatar=$('#vipPreviewAvatar'),previewName=$('#vipPreviewUsername');
    if(vipMemberRank)vipMemberRank.textContent=challengeVipStatus(state.stage-1);
    if(previewRank)previewRank.textContent=`◆ ${challengeVipStatus(state.stage-1).toUpperCase()}`;
    if(previewAvatar){previewAvatar.src=avatar;previewAvatar.alt=`${avatarName} profile portrait`;}
    if(previewName)previewName.textContent=currentUser?.username||currentUser?.name||'Player';
    if(roomVisits)roomVisits.textContent=`Lv ${level}`;
    if(!rankView.hidden)renderLeaderboard();
    if(bar){bar.style.width=`${pct}%`;bar.setAttribute('aria-valuenow',String(Math.round(pct)));bar.setAttribute('aria-label',`${Math.round(pct)} percent complete`);}
    if(amount)amount.textContent=complete?'100 challenges won':`${formatCoins(progress)} diamonds collected`;
    if(targetLabel)targetLabel.textContent=complete?'Journey complete':`${formatCoins(target)} diamonds to win`;
    if(portrait)portrait.textContent=`Current portrait · ${avatarName}`;
    if(summary)summary.textContent=complete?'You have completed every diamond challenge.':`${formatCoins(Math.max(0,target-progress))} more diamonds to unlock ${CHALLENGE_NAMES[level-1]}.`;
    if(total)total.textContent=formatCoins(state.totalEarned);
    const gallery=$('#challengeUnlockedGallery');
    if(gallery){
      const unlocked=CHALLENGE_REWARDS.filter(reward=>state.stage>reward.level);
      gallery.hidden=unlocked.length===0;
      gallery.innerHTML=unlocked.length?`<span class="challenge-gallery-label">UNLOCKED CHARACTERS</span><div class="challenge-gallery-items">${unlocked.map(reward=>`<span class="challenge-gallery-item" title="${esc(reward.title)} · Level ${reward.level}"><img src="${esc(reward.image)}" alt="${esc(reward.title)}" loading="lazy"><small>Lv ${reward.level}</small></span>`).join('')}</div>`:'';
    }
    const recent=$('#achievementList');
    if(recent)recent.innerHTML=state.achievements.length?state.achievements.slice(0,4).map(item=>renderAchievement(item,false)).join(''):'<p class="achievement-empty">Your first challenge win will appear here.</p>';
    const all=$('#achievementsFullList');
    if(all)all.innerHTML=state.achievements.length?state.achievements.map(item=>renderAchievement(item,true)).join(''):'<div class="achievement-empty achievement-empty-large"><span>✦</span><b>No challenge wins yet</b><p>Complete your first diamond challenge to start your achievements timeline.</p></div>';
    renderWeeklyActivity(state);
  }
  function renderWeeklyActivity(state=loadChallengeState()){
    const chart=$('#activityChart');if(!chart)return;
    const today=new Date();today.setHours(0,0,0,0);
    const days=Array.from({length:7},(_,index)=>{const date=new Date(today);date.setDate(today.getDate()-6+index);return date;});
    const daily=new Map();
    state.earnings.forEach(item=>{const key=localDayKey(new Date(Number(item.at)));daily.set(key,(daily.get(key)||0)+Number(item.amount||0));});
    const values=days.map(date=>daily.get(localDayKey(date))||0),max=Math.max(0,...values),weekTotal=values.reduce((sum,value)=>sum+value,0);
    const previousStart=new Date(today);previousStart.setDate(today.getDate()-13);
    const previousEnd=new Date(today);previousEnd.setDate(today.getDate()-7);
    const previousTotal=state.earnings.reduce((sum,item)=>{const date=new Date(Number(item.at));date.setHours(0,0,0,0);return date>=previousStart&&date<=previousEnd?sum+Number(item.amount||0):sum;},0);
    chart.setAttribute('aria-label',`Diamond earnings for the seven days ending ${today.toLocaleDateString()}: ${values.map((value,index)=>`${days[index].toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})}, ${formatCoins(value)} diamonds`).join('; ')}.`);
    chart.innerHTML=days.map((date,index)=>{
      const value=values[index],height=value>0?Math.max(8,Math.round(value/max*72)):0;
      const day=date.toLocaleDateString(undefined,{weekday:'short'}),monthDay=date.toLocaleDateString(undefined,{month:'short',day:'numeric'}),fullDate=date.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
      return `<div class="activity-day ${value>0?'has-earnings':'is-empty'}" title="${fullDate}: ${formatCoins(value)} diamonds"><div class="activity-bar-area">${value>0?`<span class="activity-amount">${formatCoins(value)}</span><i class="activity-bar" style="height:${height}px" aria-hidden="true"></i>`:''}</div><small><b>${day}</b><em>${monthDay}</em></small></div>`;
    }).join('');
    const note=$('#activitySummary'),dateLabel=$('#activityDateRange');
    if(dateLabel)dateLabel.textContent=`Through ${today.toLocaleDateString(undefined,{month:'short',day:'numeric'})}`;
    if(note){
      if(!weekTotal)note.innerHTML='<span aria-hidden="true">◦</span> No diamond earnings in the last 7 days';
      else if(!previousTotal)note.innerHTML=`<span aria-hidden="true">↗</span> <b>${formatCoins(weekTotal)} diamonds</b> earned this week · new activity`;
      else {const change=(weekTotal-previousTotal)/previousTotal*100,phrase=change>0?'More':change<0?'Less':'The same';note.innerHTML=`<span aria-hidden="true">${change>=0?'↗':'↘'}</span> ${phrase} than the previous 7 days <b class="${change>=0?'is-positive':'is-negative'}">${change>0?'+':''}${change.toFixed(1)}%</b>`;}
    }
  }

  function accountFeatureKey(key,userId=currentUser&&currentUser.id){return `${key}:${userId||'guest'}`;}
  function loadRoomState(key){
    try{const saved=JSON.parse(localStorage.getItem(accountFeatureKey(key))||'{}'),state={};
      if(!saved||typeof saved!=='object'||Array.isArray(saved))return state;
      if(key===ROOM_DEPOSITS_KEY){
        Object.values(VIP_ROOM_DETAILS).forEach(room=>{
          const deposit=saved[room.id],amount=Number(deposit?.amount),nextPayoutAt=Number(deposit?.nextPayoutAt??deposit?.claimAt);
          if(Number.isFinite(amount)&&amount>0&&Number.isFinite(nextPayoutAt)&&nextPayoutAt>0){
            const startedAt=Number(deposit.startedAt)||nextPayoutAt-ROOM_LOCK_MS,profitPaid=Number(deposit.profitPaid??0),dailyProfit=roomCommission(amount,room);
            const paidPeriodsRaw=Number(deposit.paidPeriods),paidPeriods=Number.isInteger(paidPeriodsRaw)&&paidPeriodsRaw>=0?paidPeriodsRaw:(dailyProfit>0?Math.max(0,Math.floor((Math.max(0,profitPaid)+1e-8)/dailyProfit)):0);
            state[room.id]={amount:Math.round(amount*100)/100,startedAt,paidPeriods,nextPayoutAt:startedAt+(paidPeriods+1)*ROOM_LOCK_MS,profitPaid:Number.isFinite(profitPaid)?Math.max(0,Math.round(profitPaid*100)/100):0};
          }
        });
      }
      return state;
    }catch(e){return {};}
  }
  function loadRoomBadges(){
    try{
      const saved=JSON.parse(localStorage.getItem(accountFeatureKey(ROOM_BADGES_KEY))||'[]');
      return Array.isArray(saved)?saved.filter(id=>Object.values(VIP_ROOM_DETAILS).some(room=>room.id===id)):[];
    }catch(e){return [];}
  }
  function saveRoomDeposits(){
    try{localStorage.setItem(accountFeatureKey(ROOM_DEPOSITS_KEY),JSON.stringify(roomDeposits));}catch(e){}
  }
  function saveRoomBadges(){
    try{localStorage.setItem(accountFeatureKey(ROOM_BADGES_KEY),JSON.stringify(roomBadges));}catch(e){}
  }
  function loadRoomOwnership(){try{const saved=JSON.parse(localStorage.getItem(accountFeatureKey(ROOM_OWNERSHIP_KEY))||'[]');return Array.isArray(saved)?saved.filter(id=>Object.values(VIP_ROOM_DETAILS).some(room=>room.id===id)):[];}catch(e){return [];}}
  function saveRoomOwnership(){try{localStorage.setItem(accountFeatureKey(ROOM_OWNERSHIP_KEY),JSON.stringify(roomOwned));return true;}catch(e){return false;}}
  function loadRoomClaims(userId=currentUser&&currentUser.id){try{const saved=JSON.parse(localStorage.getItem(accountFeatureKey(ROOM_CLAIMS_KEY,userId))||'{}'),result={};if(saved&&typeof saved==='object'&&!Array.isArray(saved))Object.entries(saved).forEach(([id,item])=>{if(Object.values(VIP_ROOM_DETAILS).some(room=>room.id===id)&&item&&[...CHALLENGE_REWARDS,...ROOM_CHARACTERS].some(reward=>reward.image===item.image))result[id]={title:item.title,image:item.image,claimedAt:Math.max(0,Number(item.claimedAt)||0)};});return result;}catch(e){return {};}}
  function saveRoomClaims(){try{localStorage.setItem(accountFeatureKey(ROOM_CLAIMS_KEY),JSON.stringify(roomClaims));return true;}catch(e){return false;}}
  function reloadRoomFeatureState(){roomDeposits=loadRoomState(ROOM_DEPOSITS_KEY);roomBadges=loadRoomBadges();roomOwned=loadRoomOwnership();roomClaims=loadRoomClaims();updateRoomCards();}
  function getVipRoomById(id){return Object.values(VIP_ROOM_DETAILS).find(room=>room.id===id);}
  function roomCommission(amount,room){return Math.round(amount*room.rate)/100;}
  function processRoomProfitPayouts(now=Date.now()){
    const payouts=[];let totalProfit=0,changed=false;
    Object.entries(roomDeposits).forEach(([roomId,deposit])=>{
      const room=getVipRoomById(roomId),startedAt=Number(deposit.startedAt),perPeriod=room?roomCommission(deposit.amount,room):0;
      if(!room||!roomOwned.includes(roomId)||!Number.isFinite(startedAt)||!perPeriod)return;
      const elapsedPeriods=Math.max(0,Math.floor((now-startedAt)/ROOM_LOCK_MS)),paidPeriods=Math.max(0,Math.floor(Number(deposit.paidPeriods)||0));
      const periods=elapsedPeriods-paidPeriods;
      if(periods<=0){const expectedNext=startedAt+(paidPeriods+1)*ROOM_LOCK_MS;if(Number(deposit.nextPayoutAt)!==expectedNext){deposit.nextPayoutAt=expectedNext;changed=true;}return;}
      const profit=Math.round((perPeriod*periods+1e-8)*100)/100;
      deposit.paidPeriods=paidPeriods+periods;
      deposit.nextPayoutAt=startedAt+(deposit.paidPeriods+1)*ROOM_LOCK_MS;
      deposit.profitPaid=Math.round(((Number(deposit.profitPaid)||0)+profit+1e-8)*100)/100;
      changed=true;
      if(profit>0){totalProfit=Math.round((totalProfit+profit+1e-8)*100)/100;payouts.push({room,profit,periods});}
    });
    if(!changed)return 0;
    saveRoomDeposits();
    if(totalProfit>0){
      loadChallengeState();
      demoBalance=Math.round((demoBalance+totalProfit+1e-8)*100)/100;
      saveDemoBalance();
      payouts.forEach(({room,profit,periods})=>addDiamondEarning(profit,`VIP Club Room daily profit · ${room.badge} · ${periods}d`));
      showToast(`${formatCoins(totalProfit)} sample diamonds credited as daily Club Room profit.`);
    }else updateVipRoomPage();
    return totalProfit;
  }
  function formatRoomTime(ms){
    const seconds=Math.max(0,Math.ceil(ms/1000)),hours=Math.floor(seconds/3600),minutes=Math.floor(seconds%3600/60),rest=seconds%60;
    return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(rest).padStart(2,'0')}`;
  }
  function updateRoomDepositEstimate(){
    const room=getVipRoomById(activeVipRoomId),input=$('#roomDepositAmount');
    if(!room||!input)return;
    const hasAccess=roomOwned.includes(room.id),amount=Number(input.value),valid=hasAccess&&Number.isFinite(amount)&&amount>=1&&amount<=demoBalance;
    input.max=String(Math.max(1,demoBalance));
    $('#roomDepositBalance').textContent=`${formatCoins(demoBalance)} diamonds available`;
    $('#roomDepositEstimate').textContent=!hasAccess
      ?'Purchase this room to unlock its diamond vault.'
      :valid?`${formatCoins(roomCommission(amount,room))} sample diamonds credited every 24 hours. Withdraw principal anytime, no fee.`
      :'Deposit at least 1 diamond. Daily profit is credited every 24 hours.';
    $('#roomDepositSubmit').disabled=!valid||!!roomDeposits[room.id];
  }
  function updateVipRoomPage(){
    const room=getVipRoomById(activeVipRoomId);
    if(!room||vipRoomPage.hidden)return;
    const hasAccess=roomOwned.includes(room.id),claim=roomClaims[room.id];
    $('#vipRoomPageBalance').textContent=`${formatCoins(demoBalance)} diamonds`;
    $('#vipRoomBadgeName').textContent=room.badge;
    $('#roomAccessStatus').textContent=hasAccess?'Permanent access unlocked':'Purchase once. Keep access permanently.';
    $('#roomAccessDetails').textContent=hasAccess?'This room is yours. Re-entry is free; no repeat fee.':`One-time fee: ${formatCoins(room.fee)} sample diamonds. Includes +${room.challengeLevels} challenge levels and their diamond rewards.`;
    $('#buyVipRoomAccess').hidden=hasAccess;
    $('#buyVipRoomAccess').textContent=`Purchase access · ${formatCoins(room.fee)} diamonds`;
    $('#buyVipRoomAccess').disabled=false;
    $('#roomPurchaseBanner').classList.toggle('is-owned',hasAccess);
    const challengePortraitActive=!!loadChallengeState().challengeAvatar;
    $('#vipRoomBadgeStatus').textContent=!hasAccess?'Purchase room access to claim its badge and lucky NFT ape.':claim?`You unlocked ${claim.title}. Your room character is your profile portrait until a new level portrait replaces it.`:'Claim once to reveal your lucky NFT ape character and room badge.';
    $('#claimVipRoomBadge').disabled=!hasAccess||!!claim;
    $('#claimVipRoomBadge').textContent=claim?'Character claimed ✓':hasAccess?`Claim badge + character`:'Unlock room to claim';
    const mark=$('#vipRoomBadgeMark');mark.innerHTML=claim?`<img src="${esc(claim.image)}" alt="">`:esc(room.badge.slice(0,1));
    $('#roomCommissionRate').textContent=`${room.rate}%`;
    $('#roomDepositTier').textContent=`${room.rate}% profit every 24 hours`;
    const deposit=roomDeposits[room.id],form=$('#roomDepositForm'),active=$('#roomDepositActive');
    form.hidden=!!deposit;active.hidden=!deposit;
    const amountInput=$('#roomDepositAmount'),submit=$('#roomDepositSubmit');
    amountInput.disabled=!hasAccess;submit.disabled=!hasAccess||!!deposit;
    if(deposit){
      const dailyProfit=roomCommission(deposit.amount,room),remaining=deposit.nextPayoutAt-Date.now();
      $('#roomDepositAmountLocked').textContent=`${formatCoins(deposit.amount)} diamonds`;
      $('#roomDepositProfitPaid').textContent=`${formatCoins(Number(deposit.profitPaid)||0)} diamonds`;
      $('#roomDepositDailyProfit').textContent=`${formatCoins(dailyProfit)} diamonds`;
      $('#roomDepositCountdown').textContent=remaining>0?`Next ${formatCoins(dailyProfit)}-diamond profit in ${formatRoomTime(remaining)}`:'Daily profit is being credited.';
      $('#withdrawRoomDeposit').disabled=!hasAccess;
    }else{
      updateRoomDepositEstimate();
    }
    updateRoomCards();
  }
  function updateRoomDepositTimer(){
    processRoomProfitPayouts();
    const room=getVipRoomById(activeVipRoomId),deposit=room&&roomDeposits[room.id];
    if(!room||vipRoomPage.hidden||!deposit)return;
    const dailyProfit=roomCommission(deposit.amount,room),remaining=deposit.nextPayoutAt-Date.now();
    $('#roomDepositCountdown').textContent=remaining>0?`Next ${formatCoins(dailyProfit)}-diamond profit in ${formatRoomTime(remaining)}`:'Daily profit is being credited.';
    $('#withdrawRoomDeposit').disabled=!roomOwned.includes(room.id);
  }
  function startRoomDeposit(){
    const room=getVipRoomById(activeVipRoomId),input=$('#roomDepositAmount'),amount=Math.round(Number(input.value)*100)/100;
    if(!room||!roomOwned.includes(room.id)||!Number.isFinite(amount)||amount<1||amount>demoBalance||roomDeposits[room.id])return;
    const startedAt=Date.now();
    roomDeposits[room.id]={amount,startedAt,paidPeriods:0,nextPayoutAt:startedAt+ROOM_LOCK_MS,profitPaid:0};
    saveRoomDeposits();
    demoBalance=Math.max(0,Math.round((demoBalance-amount)*100)/100);saveDemoBalance();
    updateVipRoomPage();
    showToast(`${formatCoins(amount)} sample diamonds deposited. Daily profit starts in 24 hours.`);
  }
  function withdrawRoomDeposit(){
    const room=getVipRoomById(activeVipRoomId);
    if(!room||!roomOwned.includes(room.id))return;
    processRoomProfitPayouts();
    const deposit=roomDeposits[room.id];
    if(!deposit){updateVipRoomPage();return;}
    const principal=deposit.amount;
    demoBalance=Math.round((demoBalance+principal+1e-8)*100)/100;
    delete roomDeposits[room.id];saveRoomDeposits();saveDemoBalance();updateVipRoomPage();
    showToast(`${formatCoins(principal)} sample diamonds returned with no withdrawal fee.`);
  }
  function claimVipRoomBadge(){
    const room=getVipRoomById(activeVipRoomId);
    if(!room)return;
    if(!roomOwned.includes(room.id)){showToast('Purchase permanent room access before claiming its character.');return;}
    if(roomClaims[room.id])return;
    const reward=ROOM_CHARACTERS[secureRandomInt(ROOM_CHARACTERS.length)],claimedAt=Date.now();
    const previous={...roomClaims};roomClaims[room.id]={title:reward.title,image:reward.image,claimedAt};
    if(!saveRoomClaims()){roomClaims=previous;showToast('The character reward could not be saved in this browser.');return;}
    roomBadges=[...new Set([...roomBadges,room.id])];saveRoomBadges();
    const state=loadChallengeState();
    state.roomAvatar=reward.image;state.roomAvatarName=reward.title;state.roomAvatarAt=claimedAt;state.avatar=reward.image;state.avatarName=reward.title;state.avatarUpdatedAt=claimedAt;
    queueProfileReward({key:`room-character:${room.id}`,type:'character',title:reward.title,detail:`Your ${room.badge} room character is ready on your profile.`,image:reward.image});
    saveChallengeState(state);
    renderChallengeProfile();
    updateVipRoomPage();
    const badgeCard=$('.room-badge-card');badgeCard?.classList.remove('is-revealing');void badgeCard?.offsetWidth;badgeCard?.classList.add('is-revealing');window.setTimeout(()=>badgeCard?.classList.remove('is-revealing'),950);
    showToast(`${reward.title} unlocked. Your profile portrait is updated.`);
  }
  function diamondsForChallengeLevels(state,levels){
    let stage=state.stage,progress=state.progress,total=0,granted=0;
    while(granted<levels&&stage<=100){total+=Math.max(0,challengeTarget(stage)-progress);stage++;progress=0;granted++;}
    return Math.floor(total+Number.EPSILON);
  }
  function awardRoomChallengeLevels(room){
    const state=loadChallengeState(),before=state.stage,requested=Math.max(0,Math.floor(room.challengeLevels||0));
    const reward=diamondsForChallengeLevels(state,requested),credited=Math.min(reward,Math.max(0,MAX_DEMO_BALANCE-demoBalance));
    if(credited>0){demoBalance=Math.round((demoBalance+credited)*100)/100;saveDemoBalance();applyChallengeEarning(state,credited,`${room.badge} room level reward`);saveChallengeState(state);renderChallengeProfile();}
    return {levels:Math.max(0,state.stage-before),diamonds:credited};
  }
  function purchaseVipRoomAccess(room){
    if(!room||roomOwned.includes(room.id))return true;
    if(demoBalance<room.fee){showToast(`You need ${formatCoins(room.fee)} sample diamonds to purchase ${room.badge} access.`);return false;}
    const userId=currentUser&&currentUser.id,nextBalance=Math.round((demoBalance-room.fee)*100)/100,nextOwned=[...roomOwned,room.id];
    try{
      localStorage.setItem(walletKey(userId),String(nextBalance));
      localStorage.setItem(accountFeatureKey(ROOM_OWNERSHIP_KEY,userId),JSON.stringify(nextOwned));
    }catch(e){
      try{localStorage.setItem(walletKey(userId),String(demoBalance));localStorage.setItem(accountFeatureKey(ROOM_OWNERSHIP_KEY,userId),JSON.stringify(roomOwned));}catch(ignore){}
      showToast('Room purchase was not saved. No access was unlocked.');return false;
    }
    demoBalance=nextBalance;roomOwned=nextOwned;updateWalletUI();updateRoomCards();
    const reward=awardRoomChallengeLevels(room);
    showToast(`${room.badge} access is permanent. +${reward.levels} levels and ${formatCoins(reward.diamonds)} diamonds awarded.`);
    return true;
  }
  function roomDisplayName(room){return Object.entries(VIP_ROOM_DETAILS).find(([,details])=>details.id===room?.id)?.[0]||'VIP Room';}
  function closeRoomPurchaseDialog(){
    const backdrop=$('#roomPurchaseBackdrop');if(backdrop)backdrop.hidden=true;
    pendingVipRoomPurchaseId=null;
  }
  function openRoomPurchaseDialog(room){
    if(!room)return;
    if(roomOwned.includes(room.id)){openVipRoomPage(room.id,true,false);return;}
    pendingVipRoomPurchaseId=room.id;
    const name=roomDisplayName(room),enough=demoBalance>=room.fee;
    $('#roomPurchaseTitle').textContent=`Purchase ${name}?`;
    $('#roomPurchaseDescription').textContent=`Are you sure you want to purchase permanent access to ${name}? This one-time purchase uses sample diamonds only.`;
    $('#roomPurchaseFee').innerHTML=`<svg class="diamond-svg tiny-diamond" aria-hidden="true"><use href="#premiumDiamond"></use></svg> ${formatCoins(room.fee)} diamonds`;
    $('#roomPurchaseBalance').textContent=`${formatCoins(demoBalance)} diamonds`;
    $('#roomPurchaseBalanceAfter').textContent=`${formatCoins(Math.max(0,demoBalance-room.fee))} diamonds`;
    const features=[`Permanent ${name} access — re-entry is free`,`+${room.challengeLevels} challenge levels with their diamond rewards`,`Daily sample-diamond profit at ${room.rate}% every 24 hours; principal is withdrawable anytime with no fee`,`${room.badge} room badge and a claimable NFT character`,...room.perks];
    $('#roomPurchaseFeatures').innerHTML=[...new Set(features)].map(text=>`<li>${esc(text)}</li>`).join('');
    $('#roomPurchaseStatus').textContent=enough?'Your balance covers this purchase.':`You need ${formatCoins(room.fee-demoBalance)} more diamonds. Purchase is disabled until you have enough.`;
    $('#roomPurchaseConfirm').disabled=!enough;
    $('#roomPurchaseBackdrop').hidden=false;
    $('#roomPurchaseCancel').focus({preventScroll:true});
  }
  function confirmRoomPurchase(){
    const room=getVipRoomById(pendingVipRoomPurchaseId);
    if(!room)return closeRoomPurchaseDialog();
    if(demoBalance<room.fee){$('#roomPurchaseStatus').textContent=`You need ${formatCoins(room.fee-demoBalance)} more diamonds.`;$('#roomPurchaseConfirm').disabled=true;return;}
    if(!purchaseVipRoomAccess(room))return;
    recordVipRoomVisit();
    const roomId=room.id;
    closeRoomPurchaseDialog();
    openVipRoomPage(roomId,true,false);
  }
  function updateRoomCards(){
    const count=$('#ownedRoomCount');if(count)count.textContent=`${roomOwned.length} of ${Object.keys(VIP_ROOM_DETAILS).length}`;
    $$('[data-vip-room]').forEach(button=>{
      const room=VIP_ROOM_DETAILS[button.dataset.vipRoom];if(!room)return;
      const owned=roomOwned.includes(room.id),card=button.closest('.vip-room-card'),fee=card?.querySelector('.room-meta b'),feeLabel=card?.querySelector('.room-meta>span');
      button.textContent=owned?'Open your room →':'Purchase room →';
      button.setAttribute('aria-label',owned?`Open your permanently owned ${button.dataset.vipRoom}`:`Purchase permanent access to ${button.dataset.vipRoom} for ${formatCoins(room.fee)} diamonds`);
      if(fee)fee.innerHTML=owned?'Owned permanently':`<svg class="diamond-svg tiny-diamond" aria-hidden="true"><use href="#premiumDiamond"></use></svg> ${formatCoins(room.fee)} diamonds`;
      if(feeLabel)feeLabel.textContent=owned?'ACCESS OWNED':'PURCHASE FEE';
      card?.classList.toggle('is-owned',owned);
    });
  }
  function secureRandomInt(max){
    if(window.crypto&&window.crypto.getRandomValues){
      const range=0x100000000, limit=Math.floor(range/max)*max, buf=new Uint32Array(1); let value;
      do { window.crypto.getRandomValues(buf); value=buf[0]; } while(value>=limit);
      return value%max;
    }
    return Math.floor(Math.random()*max);
  }
  function updateDicePickStatus(){
    const count=dicePicks.size, label=$('#dicePickCount');
    if(label)label.textContent=`${count} / 5 selected`;
    const newBoard=$('#newDiceBoard');
    if(newBoard){newBoard.hidden=!diceBoardLocked;newBoard.disabled=demoRoundBusy;}
    const action=$('#placeDemoBet');
    if(action&&activeDemoGame!=='plinko'){
      $('#demoRollLabel').textContent=diceBoardLocked?'New number board':count===5?'Draw 5 numbers':`Choose ${5-count} more`;
    }
  }
  function updateDemoBetControls(){
    const input=$('#demoBetAmount'), button=$('#placeDemoBet'); if(!input||!button)return;
    const isPlinko=activeDemoGame==='plinko', unit=isPlinko?PLINKO_UNIT_STAKE:10;
    const max=Math.min(1000,Math.floor(demoBalance/unit)*unit);
    $('#demoBetLimit').textContent=`Max ${formatCoins(max)}`;
    input.min=String(unit);input.step=String(unit);input.max=String(Math.max(unit,max));
    if(Number(input.value)>max&&max>=unit)input.value=String(max);
    $$('.demo-bet-presets [data-bet-amount]').forEach(p=>{p.disabled=Number(p.dataset.betAmount)>max;});
    const amount=Number(input.value), valid=Number.isInteger(amount)&&amount>=unit&&amount<=1000&&amount%unit===0&&amount<=demoBalance;
    const picksReady=isPlinko||(dicePicks.size===5&&!diceBoardLocked);
    input.setAttribute('aria-invalid',String(input.value!==''&&!valid));
    button.disabled=demoRoundBusy||max<unit||!valid||!picksReady;
    if(isPlinko&&!demoRoundBusy&&!plinkoStatusIsResult){
      const balls=valid?Math.floor(amount/PLINKO_UNIT_STAKE):1;
      $('#plinkoBoardStatus').textContent=`${formatCoins(balls*PLINKO_UNIT_STAKE)} diamonds = ${balls} ${balls===1?'ball':'balls'} · 50% win chance per ball.`;
    }
    if(max<unit){$('#demoBetError').hidden=false;$('#demoBetError').textContent=`You need at least ${unit} sample diamonds to play a round.`;}
    else if(valid||input.value===''){ $('#demoBetError').hidden=true; $('#demoBetError').textContent=''; }
    else {$('#demoBetError').hidden=false;$('#demoBetError').textContent=`Use a multiple of ${unit} from ${unit} to ${formatCoins(max)} coins, within your diamond balance.`;}
    updateDicePickStatus();
  }
  function newDiceBoard(){
    const pool=Array.from({length:99},(_,i)=>i+1);
    for(let i=0;i<35;i++){const j=i+secureRandomInt(pool.length-i);[pool[i],pool[j]]=[pool[j],pool[i]];}
    diceNumberValues=pool.slice(0,35).sort((a,b)=>a-b);dicePicks.clear();diceBoardLocked=false;
    const grid=$('#diceNumberGrid');grid.classList.remove('is-drawing');
    grid.innerHTML=diceNumberValues.map((number,index)=>`<button type="button" class="dice-number-cell" data-dice-index="${index}" aria-pressed="false" aria-label="Choose ${number}">${number}</button>`).join('');
    $('#dicePickResult').textContent='Choose five numbers. A new shuffled board is used each round.';
    updateDemoBetControls();
  }
  async function animateDiceReveal(winningIndices){
    const grid=$('#diceNumberGrid'), cells=$$('.dice-number-cell',grid), winning=new Set(winningIndices), picks=new Set(dicePicks);
    grid.classList.add('is-drawing');
    cells.forEach(cell=>{cell.classList.remove('is-selected','is-winning','is-missed','is-revealed');cell.classList.add('is-concealed');cell.disabled=true;});
    const order=Array.from({length:cells.length},(_,i)=>i);
    for(let i=order.length-1;i>0;i--){const j=secureRandomInt(i+1);[order[i],order[j]]=[order[j],order[i]];}
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for(const index of order){
      const cell=cells[index];cell.classList.remove('is-concealed');cell.classList.add('is-revealed');
      if(winning.has(index))cell.classList.add('is-winning');
      if(picks.has(index)&&!winning.has(index))cell.classList.add('is-missed');
      cell.setAttribute('aria-label',`${diceNumberValues[index]}${winning.has(index)?', drawn winner':picks.has(index)?', selected but not drawn':''}`);
      if(!reduced)await new Promise(resolve=>window.setTimeout(resolve,28));
    }
    grid.classList.remove('is-drawing');
  }
  const DEMO_HISTORY_LIMIT=5;
  function demoHistoryKey(){return `kikabet_demo_history_${currentUser&&currentUser.id?currentUser.id:'guest'}`;}
  function loadDemoHistory(){
    try{const list=JSON.parse(localStorage.getItem(demoHistoryKey())||'[]');return Array.isArray(list)?list.filter(item=>item&&Number.isFinite(Number(item.bet))&&Number.isFinite(Number(item.delta))).slice(0,DEMO_HISTORY_LIMIT):[];}catch(e){return [];}
  }
  function saveDemoHistory(){try{localStorage.setItem(demoHistoryKey(),JSON.stringify(demoHistory.slice(0,DEMO_HISTORY_LIMIT)));}catch(e){}}
  function renderDemoHistory(){
    const host=$('#demoHistoryList');
    demoHistory=loadDemoHistory();
    host.innerHTML=demoHistory.length?demoHistory.map(item=>{
      const hasSettlement=Number.isFinite(Number(item.bonus))&&Number.isFinite(Number(item.stakeLost));
      if(!hasSettlement)return `<span class="demo-history-pill${item.win?'':' is-loss'}"><strong>${item.win?'WIN':'LOSS'} · ${item.win?'+':'−'}${formatCoins(Math.abs(item.delta))} diamonds</strong>Bet ${formatCoins(item.bet)}</span>`;
      const bonus=Math.max(0,Number(item.bonus)),stakeLost=Math.max(0,Number(item.stakeLost));
      const label=bonus>0?`BONUS +${formatCoins(bonus)} diamonds`:`STAKE LOST ${formatCoins(stakeLost)} diamonds`;
      return `<span class="demo-history-pill${bonus>0?'':' is-loss'}"><strong>${label}</strong>Bet ${formatCoins(item.bet)}</span>`;
    }).join(''):'<span class="demo-history-empty">Your sample rounds will appear here.</span>';
  }
  function openDemoGame(id,push=true){
    const game=demoGames[id]||demoGames['neon-dice'];
    demoReturnView=push?(vipView.hidden?'home':'vip'):'vip';
    activeDemoGame=demoGames[id]?id:'neon-dice';
    const isPlinko=activeDemoGame==='plinko';
    $$('.demo-bet-presets [data-bet-amount]').forEach((preset,index)=>{
      const amount=(isPlinko?[5,10,15,20]:[10,20,50,100])[index];
      preset.dataset.betAmount=String(amount);preset.textContent=String(amount);
    });
    newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;messagesView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; demoGameView.hidden=false; $('#emptyState').hidden=true;
    demoGameView.classList.toggle('is-plinko',isPlinko); $('#plinkoBoardPanel').hidden=!isPlinko; $('#dicePickPanel').hidden=isPlinko; $('#demoDiceStage').hidden=true;
    $('#demoGameTitle').textContent=game.title; $('#demoGameDescription').textContent=game.desc; $('#demoGameCover').src=`assets/${game.image}`; $('#demoGameCover').alt=isPlinko?'Plinko peg board photo':`${game.title} game artwork`;
    const art=$('.demo-game-art'); art.dataset.gameTheme=activeDemoGame;
    const sideCover=$('.demo-side-art img'); sideCover.src=`assets/${game.image}`; sideCover.alt=isPlinko?'Photograph of a Plinko peg board':'Game artwork';
    $('#demoArtCaption').textContent=game.caption; $('#demoRuleText').textContent=game.rule;
    $('#demoFairnessText').textContent='Luck decides this sample round. This arcade prototype uses local randomness and sample diamonds only. It does not process real-world payments or provide cash rewards.';
    $('#demoGameBadges').innerHTML=isPlinko
      ?'<span><b>50%</b> win per ball</span><span><b>50%</b> loss per ball</span><span><b>3×</b> top pocket</span>'
      :'<span><b>50%</b> bonus chance</span><span><b>5 × 7</b> number board</span><span><b>Pick 5</b> numbers</span>';
    const action=$('#placeDemoBet'); action.classList.toggle('plinko-drop-button',isPlinko); $('#demoRollLabel').textContent=isPlinko?'Drop the ball':'Choose 5 more';
    $('#demoDieOne').textContent='3'; $('#demoDieTwo').textContent='5';
    $('#demoRoundResult').textContent='Play your first sample round to start.'; $('#demoRoundResult').className='demo-round-result';
    plinkoStatusIsResult=false;
    $('#plinkoBoardStatus').textContent=isPlinko?'5 diamonds = 1 ball · 50% chance to win per ball.':'Each round has a 50% chance to match at least one pick.'; resetPlinkoBoard();
    demoRoundBusy=false; dicePicks.clear(); diceBoardLocked=false;
    $('.demo-bet-help').textContent=isPlinko
      ?'Every 5 diamonds is one ball and one independent bet. Each ball has a 50% chance to land green. Red pockets lose that ball’s stake; green pockets return its stake plus a bonus.'
      :'Bet in steps of 10 diamonds. Each round has a 50% chance to match at least one pick. Your stake is deducted first; any bonus is shown separately, and five matches return your stake plus the full bonus.';
    if(isPlinko)renderPlinkoBoard();else newDiceBoard();
    setActiveNavigation('VIP Club'); setGameChat(false); closeMobileNavigation();
    $('#demoBetAmount').value=isPlinko?'5':'10'; updateDemoBetControls(); renderDemoHistory();
    if(push)history.pushState({view:'demo-game',id:activeDemoGame},'',`#play/${activeDemoGame}`);
    $('#mainContent').scrollTop=0; animatePage(demoGameView);
  }
  function renderPlinkoBoard(){
    const pegs=$('#plinkoPegs'), pockets=$('#plinkoPockets');
    if(!pegs||!pockets)return;
    let pegMarkup='';
    for(let row=0;row<PLINKO_ROWS;row++){
      const y=70+row*29;
      for(let col=0;col<=row;col++){
        const x=220+(col-row/2)*26;
        pegMarkup+=`<circle cx="${x}" cy="${y}" r="3.5" />`;
      }
    }
    pegs.innerHTML=pegMarkup;
    pockets.innerHTML=PLINKO_MULTIPLIERS.map((multiplier,lane)=>{
      const x=51+lane*26, center=64+lane*26, label=`${multiplier.toFixed(1).replace(/\.0$/,'')}×`, color=multiplier>=1?'plinko-pocket-win':'plinko-pocket-loss';
      return `<g class="plinko-pocket ${color}" id="plinkoPocket${lane}"><rect x="${x+1.5}" y="420" width="23" height="34" rx="5"/><text x="${center}" y="437">${label}</text></g>`;
    }).join('');
  }
  function resetPlinkoBoard(){
    const ball=$('#plinkoBall'), shine=$('#plinkoBallShine'), board=$('#plinkoBoardPanel');
    $$('.plinko-ball-instance').forEach(node=>node.remove());
    if(ball){ball.setAttribute('cx','220');ball.setAttribute('cy','34');ball.setAttribute('r','8');}
    if(shine){shine.setAttribute('cx','218');shine.setAttribute('cy','31.6');}
    if(board)board.classList.remove('is-dropping');
    $$('.plinko-pocket').forEach(pocket=>pocket.classList.remove('is-landed','is-win','is-loss','is-pending-win','is-pending-loss'));
  }
  function animatePlinkoBatch(count){
    const svg=$('#plinkoBoardSvg'), baseBall=$('#plinkoBall'), baseShine=$('#plinkoBallShine'), pockets=$('#plinkoPockets');
    if(!svg||!baseBall||!pockets)return Promise.reject(new Error('Plinko board is not ready'));
    const svgNS='http://www.w3.org/2000/svg', reduced=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const balls=Array.from({length:count},(_,index)=>{
      const directions=Array.from({length:PLINKO_ROWS},()=>secureRandomInt(2)?1:-1);
      const lane=directions.filter(direction=>direction===1).length, points=[{x:220,y:34}];let x=220;
      directions.forEach((direction,row)=>{
        const pegY=70+row*29;
        points.push({x,y:pegY-9});
        x+=direction*13;
      });
      points.push({x,y:437});
      const circle=index===0?baseBall:document.createElementNS(svgNS,'circle');
      const shine=index===0?baseShine:document.createElementNS(svgNS,'circle');
      if(index>0){
        circle.classList.add('plinko-ball','plinko-ball-instance');circle.setAttribute('r',count>1?'5.7':'8');circle.setAttribute('aria-hidden','true');
        shine.classList.add('plinko-ball-shine','plinko-ball-instance');shine.setAttribute('r','1.5');shine.setAttribute('aria-hidden','true');
        svg.insertBefore(circle,pockets);svg.insertBefore(shine,pockets);
      }else{
        circle.setAttribute('r',count>1?'5.7':'8');
      }
      return {lane,points,circle,shine,index};
    });
    const duration=reduced?140:(count===1?2900:Math.max(1700,2700-count*100));
    const stagger=count===1?0:Math.min(65,Math.floor(300/Math.max(1,count-1)));
    return new Promise(resolve=>{
      const startedAt=performance.now();let done=false,timer=0;
      const setBall=(item,progress)=>{
        const last=item.points.length-2,segment=progress*(last+1),index=Math.min(last,Math.floor(segment)),local=segment-index;
        const from=item.points[index],to=item.points[index+1];
        const sx=local*local*(3-2*local), cx=from.x+(to.x-from.x)*(index===0?0:sx);
        // first and last legs fall under gravity; middle legs hop off a peg and drop to the next one
        const y=(index===0||index===last)?from.y+(to.y-from.y)*local*local:from.y+(to.y-from.y)*local-12*local*(1-local);
        item.circle.setAttribute('cx',cx.toFixed(1));item.circle.setAttribute('cy',y.toFixed(1));
        if(item.shine){item.shine.setAttribute('cx',(cx-2).toFixed(1));item.shine.setAttribute('cy',(y-2.4).toFixed(1));}
        if(progress>=.92&&!item.pending){
          item.pending=true;
          const pocket=$(`#plinkoPocket${item.lane}`);
          if(pocket){pocket.classList.remove('is-pending-win','is-pending-loss');pocket.classList.add(PLINKO_MULTIPLIERS[item.lane]>0?'is-pending-win':'is-pending-loss');}
        }
      };
      const cleanup=()=>{
        $$('.plinko-ball-instance').forEach(node=>node.remove());
        baseBall.setAttribute('cx','220');baseBall.setAttribute('cy','34');baseBall.setAttribute('r','8');
        if(baseShine){baseShine.setAttribute('cx','218');baseShine.setAttribute('cy','31.6');}
      };
      const finish=()=>{
        if(done)return;done=true;clearTimeout(timer);document.removeEventListener('visibilitychange',onVisibility);
        balls.forEach(item=>{
          setBall(item,1);
          const pocket=$(`#plinkoPocket${item.lane}`);
          if(pocket){pocket.classList.remove('is-pending-win','is-pending-loss');pocket.classList.add('is-landed',PLINKO_MULTIPLIERS[item.lane]>0?'is-win':'is-loss');}
        });
        cleanup();resolve(balls.map(({lane})=>({lane,multiplier:PLINKO_MULTIPLIERS[lane]})));
      };
      const onVisibility=()=>{if(document.hidden)finish();};
      const frame=now=>{
        if(done)return;
        try{
          let allFinished=true;
          balls.forEach(item=>{
            const elapsed=now-startedAt-item.index*stagger,progress=Math.max(0,Math.min(1,elapsed/duration));
            if(elapsed>=0)setBall(item,progress);
            if(progress<1)allFinished=false;
          });
          if(allFinished){finish();return;}
          requestAnimationFrame(frame);
        }catch(error){finish();}
      };
      document.addEventListener('visibilitychange',onVisibility);
      // A wall-clock fallback prevents a throttled or paused animation frame loop
      // from leaving the wager button in its loading state indefinitely.
      timer=window.setTimeout(finish,duration+stagger*count+1200);
      if(reduced||document.hidden)finish();else requestAnimationFrame(frame);
    });
  }
  async function animatePlinkoDrop(ballCount){
    const outcomes=[];
    for(let start=0;start<ballCount;start+=PLINKO_BATCH_SIZE){
      const count=Math.min(PLINKO_BATCH_SIZE,ballCount-start);
      outcomes.push(...await animatePlinkoBatch(count));
      const completed=outcomes.length;
      if(completed<ballCount)$('#plinkoBoardStatus').textContent=`Dropped ${completed} of ${ballCount} balls.`;
    }
    return outcomes;
  }
  function drawDiceRound(){
    const shouldMatch=secureRandomInt(2)===1;
    let winningIndices=[],matches=0;
    do{
      const pool=Array.from({length:35},(_,index)=>index);
      for(let index=0;index<5;index++){
        const swap=index+secureRandomInt(35-index);
        [pool[index],pool[swap]]=[pool[swap],pool[index]];
      }
      winningIndices=pool.slice(0,5);
      matches=winningIndices.reduce((total,index)=>total+(dicePicks.has(index)?1:0),0);
    }while((matches>0)!==shouldMatch);
    return {winningIndices,matches};
  }
  function finishDemoRound(stake,win,display,returnMultiplier=1,settlement=null){
    const stakeLost=Math.max(0,Number(settlement?.stakeLost)||0);
    const stakeReturned=Math.max(0,Number(settlement?.stakeReturned)||0);
    const bonus=Math.max(0,Number(settlement?.bonus)||0);
    const returned=settlement
      ?Math.max(0,Math.round(Number(settlement.returned)*100)/100)
      :Math.max(0,Math.round(stake*returnMultiplier*100)/100);
    const delta=Math.round((returned-stake)*100)/100;
    // The stake was debited as soon as the round started. Credit only the
    // round's return here so the wallet visibly reflects the wager in flight.
    demoBalance=Math.max(0,Math.round((demoBalance+returned)*100)/100);
    saveDemoBalance();
    if(delta>0)addDiamondEarning(delta,'Game winnings');
    const settlementCopy=settlement
      ?`${stakeLost>0?`Stake lost: ${formatCoins(stakeLost)} diamonds. `:''}${stakeReturned>0?`Stake returned: ${formatCoins(stakeReturned)} diamonds. `:''}${bonus>0?`Bonus won: ${formatCoins(bonus)} diamonds.`:'No bonus won.'}`
      :'';
    const detail=settlement?`${display} ${settlementCopy}`:display;
    $('#demoRoundResult').textContent=detail;
    $('#demoRoundResult').className=`demo-round-result ${win?'is-win':'is-loss'}`;
    demoHistory=loadDemoHistory();demoHistory.unshift(settlement
      ?{win:delta>0,bet:stake,delta,stakeLost,stakeReturned,bonus}
      :{win,bet:stake,delta});demoHistory=demoHistory.slice(0,DEMO_HISTORY_LIMIT);saveDemoHistory();renderDemoHistory();
    demoRoundBusy=false;$('#placeDemoBet').classList.remove('is-loading');$('#placeDemoBet').removeAttribute('aria-busy');$('.demo-game-art').classList.remove('rolling');$('#plinkoBoardPanel').classList.remove('is-dropping');
    $('#demoRollLabel').textContent=activeDemoGame==='plinko'?'Drop the ball':'New number board';
    updateDemoBetControls();
  }
  function playDemoRound(){
    const input=$('#demoBetAmount'); updateDemoBetControls();
    const stake=Number(input.value),isPlinko=activeDemoGame==='plinko',unit=isPlinko?PLINKO_UNIT_STAKE:10;
    if(!Number.isInteger(stake)||stake<unit||stake>1000||stake%unit!==0||stake>demoBalance||demoRoundBusy)return;
    if(!isPlinko&&(dicePicks.size!==5||diceBoardLocked))return;
    const action=$('#placeDemoBet'),art=$('.demo-game-art');action.disabled=true;action.classList.add('is-loading');action.setAttribute('aria-busy','true');demoRoundBusy=true;art.classList.add('rolling');
    demoBalance=Math.max(0,Math.round((demoBalance-stake)*100)/100);
    saveDemoBalance();
    if(isPlinko){
      resetPlinkoBoard();
      const ballCount=stake/PLINKO_UNIT_STAKE;
      $('#plinkoBoardPanel').classList.add('is-dropping');$('#plinkoBoardStatus').textContent=`${ballCount} ${ballCount===1?'ball is':'balls are'} bouncing through 12 rows of pegs…`;
      $('#demoRollLabel').textContent=ballCount===1?'Ball dropping…':`${ballCount} balls dropping…`;
      let settled=false;
      Promise.resolve().then(()=>animatePlinkoDrop(ballCount)).then(outcomes=>{
        const returned=Math.round(outcomes.reduce((sum,result)=>sum+PLINKO_UNIT_STAKE*result.multiplier,0)*100)/100;
        const stakeReturned=outcomes.filter(result=>result.multiplier>0).length*PLINKO_UNIT_STAKE;
        const bonus=Math.round(Math.max(0,returned-stakeReturned)*100)/100;
        const stakeLost=Math.max(0,Math.round((stake-stakeReturned)*100)/100),won=outcomes.filter(result=>result.multiplier>0).length;
        const lost=outcomes.length-won,summary=outcomes.reduce((counts,result)=>{counts[result.multiplier]=(counts[result.multiplier]||0)+1;return counts;},{});
        outcomes.forEach(({lane,multiplier})=>$(`#plinkoPocket${lane}`)?.classList.add(multiplier>0?'is-win':'is-loss'));
        const breakdown=Object.entries(summary).map(([multiplier,count])=>`${count} × ${multiplier}×`).join(', ');
        $('#plinkoBoardStatus').textContent=`${ballCount} ${ballCount===1?'ball':'balls'} landed: ${breakdown}. ${formatCoins(returned)} diamonds returned; 50% win chance per ball.`;
        const roundWin=won>0;plinkoStatusIsResult=true;
        finishDemoRound(stake,roundWin,`${won} winning and ${lost} losing ${ballCount===1?'pocket':'pockets'} (${breakdown}).`,returned/stake,{stakeLost,stakeReturned,bonus,returned});
        settled=true;
      }).catch(()=>{
        if(settled)return;
        demoBalance=Math.min(MAX_DEMO_BALANCE,demoBalance+stake);saveDemoBalance();demoRoundBusy=false;action.classList.remove('is-loading');action.removeAttribute('aria-busy');resetPlinkoBoard();
        plinkoStatusIsResult=true;$('#plinkoBoardStatus').textContent='The drop could not finish. Your full sample amount was returned; please try again.';$('#demoRollLabel').textContent='Drop the ball';$('.demo-game-art').classList.remove('rolling');updateDemoBetControls();showToast('Drop interrupted — sample amount returned');
      });
      return;
    }
    diceBoardLocked=true;updateDicePickStatus();
    const {winningIndices,matches}=drawDiceRound();
    const bonusPercent=DICE_BONUS_PERCENT[matches],returnMultiplier=matches===5?2:bonusPercent/100,win=matches>0;
    $('#dicePickResult').textContent='Revealing the draw…';
    animateDiceReveal(winningIndices).then(()=>{
      $('#dicePickResult').textContent='Draw complete. Green marks drawn winners; red marks your selected numbers that missed.';
      const display=matches?`Matched ${matches} of 5. Winning picks highlighted green.`:'No matches. Selected numbers are highlighted red.';
      const returned=Math.round(stake*returnMultiplier*100)/100;
      const stakeReturned=matches===5?stake:0,bonus=matches===5?stake:returned,stakeLost=matches===5?0:stake;
      finishDemoRound(stake,win,display,returnMultiplier,{stakeLost,stakeReturned,bonus,returned});
    });
  }
  function openVipRoomPage(roomId,push=true,chargeEntry=false){
    const room=getVipRoomById(roomId),entry=Object.entries(VIP_ROOM_DETAILS).find(([,details])=>details.id===roomId);
    if(!room||!entry){openVip(false);return;}
    const [roomName]=entry,ownedBefore=roomOwned.includes(room.id);
    if(chargeEntry&&!ownedBefore&&!purchaseVipRoomAccess(room))return;
    if(chargeEntry){recordVipRoomVisit();roomVisitCopy=`${roomName} opened. Your permanent access is active.`;}
    else roomVisitCopy=roomOwned.includes(room.id)?'Permanent room access confirmed. No repeat fee is charged.':'Preview only. Purchase access once to claim rewards and unlock the room vault.';
    activeVipRoomId=room.id;
    vipRoomPage.hidden=false;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;messagesView.hidden=true;achievementsView.hidden=true;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;demoGameView.hidden=true;
    $('#vipRoomExperience').className=`vip-room-experience theme-${room.theme}`;
    $('#vipRoomPageTitle').textContent=roomName;$('#vipRoomCategory').textContent=room.category;
    $('#vipRoomPageDescription').textContent=room.description;$('#vipRoomWelcome').textContent=room.welcome;
    $('#vipRoomPageEntryFee').textContent=`${formatCoins(room.fee)} diamonds`;
    $('#vipRoomVisitCopy').textContent=roomVisitCopy;
    {const feats=[`One-time ${formatCoins(room.fee)}-diamond access — keep this room permanently, no repeat fee`,`+${room.challengeLevels} challenge levels instantly, with all their diamond rewards`,`Daily sample-diamond profit: ${formatCoins(roomCommission(100,room))} diamonds per day on a 100-diamond deposit; withdraw the principal anytime with no fee`,`Claim a random NFT ape character — it becomes your profile portrait`,`${room.badge} room badge on your profile`,...room.perks];$('#vipRoomPerksList').innerHTML=feats.map(f=>`<li><span aria-hidden="true">✦</span>${esc(f)}</li>`).join('');}
    $('#roomDepositAmount').value=String(Math.min(10,Math.floor(demoBalance*100)/100)||'');
    setActiveNavigation('VIP Club');setGameChat(false);closeMobileNavigation();
    if(push)history.pushState({view:'room',id:room.id},'',`#room/${room.id}`);
    $('#mainContent').scrollTop=0;updateVipRoomPage();animatePage(vipRoomPage);
  }
  function enterVipRoom(roomName){
    const room=VIP_ROOM_DETAILS[roomName];if(!room)return;
    if(roomOwned.includes(room.id)){openVipRoomPage(room.id,true,false);return;}
    openRoomPurchaseDialog(room);
  }
  function leaveVipRoomPage(){
    openVip(false);history.replaceState({view:'vip'},'','#vip');
  }
  function cardMarkup(game, i) {
    const favorite=isFavorite(game.id);
    return `<button class="game-card" data-game="${esc(game.id)}" aria-label="Open ${esc(game.name)} details"><img src="${esc(gameImageURL(game.img))}" alt="${esc(game.name)} cover" loading="lazy"><span class="game-card-overlay" aria-hidden="true"></span><span class="game-card-play" aria-hidden="true">›</span><span class="game-card-info"><span class="game-card-title">${esc(game.name)}</span><span class="game-card-provider">${esc(game.provider)}</span><span class="game-card-stats"><span class="game-card-players"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="4.5" r="2.5"/><path d="M2.5 14c.2-3 2.2-4.7 5.5-4.7s5.3 1.7 5.5 4.7z"/></svg>${esc(game.users)}</span><span class="game-card-rating"><b>★</b> ${esc(game.rating)}</span></span></span><span class="game-card-favorite ${favorite?'is-favorite':''}" data-favorite-game="${esc(game.id)}" role="button" tabindex="0" aria-pressed="${favorite}" aria-label="${favorite?'Remove':'Add'} ${esc(game.name)} ${favorite?'from':'to'} favorites">${favorite?'♥':'♡'}</span></button>`;
  }
  function normalizeSearchText(value){return String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();}
  function matchesSearchText(value,query){
    const needle=normalizeSearchText(query);
    if(!needle)return true;
    const haystack=normalizeSearchText(value);
    return needle.split(/\s+/).filter(Boolean).every(term=>haystack.includes(term));
  }
  function renderManagedHomeSections(searchQuery=''){
    const host=$('#managedHomeSections');if(!host)return false;
    const query=normalizeSearchText(searchQuery),byId=new Map(allDetailGames.map(game=>[game.id,game]));
    const rendered=(homepageSections||[]).map(section=>{
      let selected=(section.gameIds||[]).map(id=>byId.get(id)).filter(Boolean).slice(0,10);
      const sectionMatches=matchesSearchText(section.title,query);
      if(query&&!sectionMatches)selected=selected.filter(game=>matchesSearchText(`${game.name} ${game.provider} ${game.category} ${(game.secondaryCategories||[]).join(' ')}`,query));
      if(!selected.length)return '';
      const trackId=`managedHomeTrack-${String(section.id).replace(/[^a-z0-9-]/gi,'-')}`;
      return `<section class="game-section managed-home-section"><div class="section-heading"><h2><span class="heading-icon green">✦</span> ${esc(section.title)}</h2><div class="section-actions"><button class="see-all" type="button" data-home-view-all="home-${esc(section.id)}">View all</button><button class="carousel-btn" data-scroll="${esc(trackId)}" data-direction="left" aria-label="Previous ${esc(section.title)} games">‹</button><button class="carousel-btn next" data-scroll="${esc(trackId)}" data-direction="right" aria-label="Next ${esc(section.title)} games">›</button></div></div><div class="game-track" id="${esc(trackId)}" aria-label="${esc(section.title)} games">${selected.map(cardMarkup).join('')}</div></section>`;
    }).filter(Boolean);
    host.innerHTML=rendered.join('');
    return rendered.length>0;
  }
  function homepageViewAllFilter(sectionId){
    const section=homepageSections.find(item=>item.id===sectionId);
    if(!section)return 'all';
    const category=catalogCategories.find(name=>name.toLocaleLowerCase()===String(section.title||'').trim().toLocaleLowerCase());
    if(!category)return `home-${sectionId}`;
    const gamesById=new Map(allDetailGames.map(game=>[game.id,game]));
    const selected=(section.gameIds||[]).map(id=>gamesById.get(id)).filter(Boolean);
    if(!selected.length||selected.some(game=>game.category!==category&&!(game.secondaryCategories||[]).includes(category)))return `home-${sectionId}`;
    if(['slots','arcade games'].includes(category.toLocaleLowerCase()))return 'slots';
    return Object.keys(catalogCategoryFilters).find(key=>catalogCategoryFilters[key]===category)||`home-${sectionId}`;
  }
  function renderTracks(list=games) {
    const query=normalizeSearchText(search.value);
    const popular=[...list].sort((a,b)=>(b.users||0)-(a.users||0));
    const p=showingAll?popular:popular.slice(0,10);
    const now=[...list.slice(9),...list.slice(0,9)];
    popularTrack.innerHTML=p.map(cardMarkup).join('');
    playingTrack.innerHTML=now.slice(0,showingAll?now.length:10).map(cardMarkup).join('');
    const hasManagedSections=renderManagedHomeSections(query);
    const promoCards=$$('.home-view > .promo-grid .promo-card');
    promoCards.forEach(card=>{card.hidden=false;});
    const promoGrid=$('.home-view > .promo-grid');
    if(promoGrid)promoGrid.hidden=!!query;
    const betsSection=$('.bets-section');
    $('#popularSection').hidden=hasManagedSections;$('#playingSection').hidden=hasManagedSections;
    betsSection.hidden=!!query;
    const hasVisibleGames=hasManagedSections||(!hasManagedSections&&list.length>0);
    const hasResults=!query||hasVisibleGames;
    homeView.hidden=!!query&&!hasResults;
    $('#emptyState').hidden=hasResults;
  }
  function displayGameCategory(category){const value=String(category||'Arcade games');return value.toLowerCase()==='slots'?'Arcade games':value;}
  function renderRelated(){
    $('#relatedTrack').innerHTML = relatedGames.map(game=>`<button class="related-game" data-related="${esc(game.id)}" aria-label="Open ${esc(game.name)}"><img src="${esc(gameImageURL(game.img))}" alt="${esc(game.name)}"></button>`).join('');
  }
  function catalogCardMarkup(game,index){
    const badge=newGameIds.has(game.id)?'NEW':popularGameIds.has(game.id)?'POPULAR':'ARCADE',favorite=isFavorite(game.id);
    return `<button class="catalog-card" type="button" data-catalog-game="${esc(game.id)}" style="--card-index:${index}" aria-label="Open ${esc(game.name)} details">
      <span class="catalog-art"><img src="${esc(gameImageURL(game.img))}" alt="${esc(game.name)} artwork" loading="lazy"><span class="catalog-badge">${badge}</span><span class="catalog-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 6 10 6-10 6V6Z"/></svg></span></span>
      <span class="catalog-info"><small>${esc(game.provider)}</small><strong>${esc(game.name)}</strong><span class="catalog-meta"><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>${esc(displayGameCategory(game.category))}</span>${game.rating?`<span><b>★</b> ${esc(game.rating)}</span>`:''}</span></span>
      <span class="catalog-hover-heart ${favorite?'is-favorite':''}" data-favorite-game="${esc(game.id)}" role="button" tabindex="0" aria-pressed="${favorite}" aria-label="${favorite?'Remove':'Add'} ${esc(game.name)} ${favorite?'from':'to'} favorites">${favorite?'♥':'♡'}</span><span class="catalog-hover-info" aria-hidden="true"><small>${esc(game.provider)}</small><strong>${esc(game.name)}</strong><span class="catalog-hover-stats"><i><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="4.5" r="2.4"/><path d="M2.5 14c.2-2.8 2.1-4.3 5.5-4.3s5.3 1.5 5.5 4.3z"/></svg>${esc(game.users||0)}</i><b>★ ${esc(game.rating||'New')}</b></span></span>
    </button>`;
  }
  function renderCatalog(){
    if(favoritesMode){renderFavorites();return;}
    const query=($('#catalogSearch').value||search.value).trim().toLowerCase();
    const homeSectionId=activeCatalogFilter.startsWith('home-')?activeCatalogFilter.slice(5):'';
    const homeSection=homepageSections.find(section=>section.id===homeSectionId);
    let list=catalogGames.filter(game=>{
      const textMatch=`${game.name} ${game.provider} ${game.category} ${(game.secondaryCategories||[]).join(' ')}`.toLowerCase().includes(query);
      const filter=activeCatalogFilter;
      const categoryMatch=filter==='all'||(filter==='slots'&&(['slots','arcade games'].includes(String(game.category||'').toLowerCase())||(game.secondaryCategories||[]).some(category=>['slots','arcade games'].includes(String(category).toLowerCase()))))||filter==='popular'||filter==='playing'||
        (filter==='new'&&newGameIds.has(game.id))||
        (filter==='pragmatic'&&game.provider==='Pragmatic Play')||
        (filter==='evoplay'&&game.provider==='Evoplay')||
        (filter==='other'&&!['Pragmatic Play','Evoplay'].includes(game.provider))||
        (filter.startsWith('category-')&&(game.category===catalogCategoryFilters[filter]||(game.secondaryCategories||[]).includes(catalogCategoryFilters[filter])))||
        (!!homeSection&&(homeSection.gameIds||[]).includes(game.id));
      return textMatch&&categoryMatch;
    });
    if(activeCatalogFilter==='popular')list.sort((a,b)=>(b.users||0)-(a.users||0));
    if(activeCatalogFilter==='playing')list=[...list.slice(9),...list.slice(0,9)];
    if(homeSection){const order=new Map((homeSection.gameIds||[]).map((id,index)=>[id,index]));list.sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity));}
    if(activeCatalogFilter.startsWith('category-')||activeCatalogFilter==='slots'){const category=activeCatalogFilter==='slots'?(catalogGames.some(game=>game.category==='Arcade games')?'Arcade games':'Slots'):catalogCategoryFilters[activeCatalogFilter];list.sort((a,b)=>{const primaryA=a.category===category?0:1,primaryB=b.category===category?0:1;return primaryA-primaryB||(primaryA===0?0:a.name.localeCompare(b.name,undefined,{sensitivity:'base'}));});}
    const pageCount=Math.max(1,Math.ceil(list.length/CATALOG_PAGE_SIZE));
    catalogPage=Math.min(Math.max(1,catalogPage),pageCount);
    const pageItems=list.slice((catalogPage-1)*CATALOG_PAGE_SIZE,catalogPage*CATALOG_PAGE_SIZE);
    $('#catalogGrid').innerHTML=pageItems.map(catalogCardMarkup).join('');
    $('#catalogGrid').hidden=pageItems.length===0;
    $('#catalogEmpty').hidden=list.length>0;
    $('#catalogResultCount').textContent=list.length;
    $('#catalogHeading').textContent=catalogFilterLabels[activeCatalogFilter]||'All games';
    $('#gamesTotalCount').textContent=catalogGames.length;
    $('#allGamesCount').textContent=catalogGames.length;
    $('#catalogResultCount').setAttribute('aria-label',`${list.length} games`);
    const pagination=$('#catalogPagination');
    pagination.hidden=pageCount<=1;
    $('#catalogPageLabel').textContent=`Page ${catalogPage} of ${pageCount}`;
    $('#catalogPrevious').disabled=catalogPage<=1;
    $('#catalogNext').disabled=catalogPage>=pageCount;
    const visiblePages=new Set([1,pageCount]);
    for(let page=Math.max(1,catalogPage-2);page<=Math.min(pageCount,catalogPage+2);page++)visiblePages.add(page);
    let previousPage=0;
    $('#catalogPageNumbers').innerHTML=[...visiblePages].sort((a,b)=>a-b).map(page=>{
      const gap=page-previousPage>1?'<span class="catalog-page-ellipsis" aria-hidden="true">…</span>':'';
      previousPage=page;
      return `${gap}<button class="catalog-page-button ${page===catalogPage?'is-current':''}" type="button" data-catalog-page="${page}" aria-label="Page ${page}" ${page===catalogPage?'aria-current="page"':''}>${page}</button>`;
    }).join('');
  }
  function setActiveNavigation(category){
    if(publicPlayerView)publicPlayerView.hidden=true;
    if(category!=='Messages')stopOwnTyping();
    transactionHistoryView.hidden=true;
    activeCategory=category;
    $$('.side-link').forEach(link=>link.classList.toggle('selected',link.dataset.category===category));
    $$('.mobile-bottom-nav [data-category]').forEach(link=>{const selected=link.dataset.category===category;link.classList.toggle('active',selected);if(selected)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
    $$('.top-link').forEach(link=>link.classList.toggle('active',favoritesMode&&link.dataset.nav==='Favorites'));
  }
  function setGameChat(available){
    workspace.classList.toggle('game-open',available);
    workspace.classList.remove('chat-open');
    chatPanel.hidden=!available;
    mobileChatToggle.hidden=!available;
    mobileChatToggle.setAttribute('aria-expanded','false');
    mobileChatToggle.classList.remove('active');
    if(available){
      refreshGeneralChat();
      if(!generalChatPollTimer)generalChatPollTimer=window.setInterval(()=>{if(!document.hidden)refreshGeneralChat();},8000);
    }else if(generalChatPollTimer){
      window.clearInterval(generalChatPollTimer);
      generalChatPollTimer=0;
    }
  }
  function formatGeneralChatTime(timestamp){
    const date=new Date(Number(timestamp)||Date.now()),seconds=Math.max(0,Math.floor((Date.now()-date.getTime())/1000));
    if(seconds<45)return 'just now';
    const formatter=new Intl.RelativeTimeFormat(undefined,{numeric:'auto'});
    if(seconds<3600)return formatter.format(-Math.floor(seconds/60),'minute');
    if(seconds<86400)return formatter.format(-Math.floor(seconds/3600),'hour');
    if(seconds<604800)return formatter.format(-Math.floor(seconds/86400),'day');
    return date.toLocaleDateString(undefined,{month:'short',day:'numeric'});
  }
  function renderGeneralChat(messages,scrollToBottom=false){
    const container=$('#chatMessages'),avatarTray=$('#chatAvatars'),participantCount=$('#chatParticipantCount');
    if(!container)return;
    const wasNearBottom=container.scrollHeight-container.scrollTop-container.clientHeight<80;
    const safeMessages=(Array.isArray(messages)?messages:[]).filter(item=>item&&typeof item.id==='string'&&typeof item.userId==='string'&&typeof item.text==='string');
    const signature=safeMessages.map(item=>`${item.id}:${item.userId}:${item.avatar||''}:${item.name||''}`).join('|');
    if(signature===generalChatSignature){
      container.querySelectorAll('.chat-time').forEach((time,index)=>{const item=safeMessages[index];if(item)time.textContent=formatGeneralChatTime(item.at);});
      return;
    }
    generalChatSignature=signature;
    generalChatMessages=safeMessages;
    container.replaceChildren();
    if(!safeMessages.length){
      const empty=document.createElement('p');empty.className='chat-empty';empty.textContent='No messages yet. Start the conversation.';container.append(empty);
    }else{
      safeMessages.forEach(item=>{
        const name=String(item.name||item.username||'Player'),avatarPath=typeof item.avatar==='string'&&/^assets\/(?:challenge-avatars|nft-apes)\/[a-z0-9-]+\.webp$/.test(item.avatar)?`/${item.avatar}`:'/assets/challenge-avatars/avatar-starter.webp';
        const article=document.createElement('article');article.className='chat-message';
        const avatar=document.createElement('div');avatar.className='chat-avatar has-image';
        const image=document.createElement('img');image.src=avatarPath;image.alt='';image.loading='lazy';
        const initials=document.createElement('span');initials.textContent=(name.trim().split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()||'').join('')||'U');
        image.addEventListener('error',()=>{image.remove();avatar.classList.remove('has-image');},{once:true});
        avatar.append(image,initials);
        const copy=document.createElement('div');copy.className='chat-message-copy';
        const header=document.createElement('div'),sender=document.createElement('b');sender.textContent=name;
        if(item.userId===currentUser?.id){const you=document.createElement('em');you.textContent=' (You)';sender.append(you);}
        header.append(sender);
        const text=document.createElement('p');text.textContent=item.text;
        const time=document.createElement('time');time.className='chat-time';time.dateTime=new Date(Number(item.at)||Date.now()).toISOString();time.textContent=formatGeneralChatTime(item.at);time.title=new Date(Number(item.at)||Date.now()).toLocaleString();
        copy.append(header,text,time);article.append(avatar,copy);container.append(article);
      });
    }
    const participants=new Set(safeMessages.map(item=>item.userId));
    if(participantCount)participantCount.textContent=String(participants.size);
    if(avatarTray){
      avatarTray.replaceChildren();
      const unique=[];for(let index=safeMessages.length-1;index>=0&&unique.length<3;index--){const item=safeMessages[index];if(!unique.some(existing=>existing.userId===item.userId))unique.push(item);}
      unique.forEach(item=>{const image=document.createElement('img');image.src=typeof item.avatar==='string'&&/^assets\/(?:challenge-avatars|nft-apes)\/[a-z0-9-]+\.webp$/.test(item.avatar)?`/${item.avatar}`:'/assets/challenge-avatars/avatar-starter.webp';image.alt='';image.title=String(item.name||item.username||'Player');avatarTray.append(image);});
    }
    if(scrollToBottom||wasNearBottom)container.scrollTop=container.scrollHeight;
  }
  async function refreshGeneralChat(){
    if(!currentUser||chatPanel.hidden||generalChatBusy)return;
    generalChatBusy=true;
    try{
      const response=await fetch('/api/chat/messages',{credentials:'same-origin',cache:'no-store'});
      if(!response.ok)return;
      const data=await response.json();
      renderGeneralChat(data.messages||[]);
    }catch(error){/* Leave the last successfully loaded messages visible. */}
    finally{generalChatBusy=false;}
  }
  async function sendGeneralChatMessage(event){
    event.preventDefault();
    const input=$('#chatInput'),text=input.value.trim();
    if(!text||generalChatSending)return;
    if(!currentUser){showToast('Sign in to send a General Chat message.');return;}
    generalChatSending=true;
    const button=$('#chatForm button[type="submit"]');if(button)button.disabled=true;
    try{
      const result=await apiPost('/api/chat/messages',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,text:text.slice(0,500)});
      input.value='';
      if(result.message){
        const messages=[...generalChatMessages.filter(item=>item.id!==result.message.id),result.message].sort((a,b)=>Number(a.at)-Number(b.at)||String(a.id).localeCompare(String(b.id))).slice(-100);
        renderGeneralChat(messages,true);
      }else await refreshGeneralChat();
    }catch(error){showToast(error.message||'Your message could not be sent.');}
    finally{generalChatSending=false;if(button)button.disabled=false;}
  }
  function gameStayStorageKey(userId=currentUser&&currentUser.id){return `${GAME_STAY_KEY}:${userId||'guest'}`;}
  function loadGameStayRewards(userId){
    try{
      const rows=JSON.parse(localStorage.getItem(gameStayStorageKey(userId))||'[]');
      return Array.isArray(rows)?rows.filter(item=>item&&typeof item.gameId==='string'&&typeof item.gameName==='string'&&Number(item.diamonds)>0&&Number.isFinite(Number(item.at))).slice(-1000):[];
    }catch(e){return [];}
  }
  function gameStaySummary(userId){
    const rows=loadGameStayRewards(userId);if(!rows.length)return null;
    const byGame=new Map();
    rows.forEach(item=>{
      const previous=byGame.get(item.gameId)||{gameId:item.gameId,gameName:item.gameName,diamonds:0,lastAt:0,lastChallenge:''};
      previous.diamonds+=Number(item.diamonds)||0;
      if(Number(item.at)>=previous.lastAt){previous.lastAt=Number(item.at);previous.lastChallenge=item.challengeName||'';}
      byGame.set(item.gameId,previous);
    });
    const bestGame=[...byGame.values()].sort((a,b)=>b.diamonds-a.diamonds||b.lastAt-a.lastAt||a.gameName.localeCompare(b.gameName))[0];
    return {totalDiamonds:rows.reduce((sum,item)=>sum+(Number(item.diamonds)||0),0),bestGame,lastAt:Math.max(...rows.map(item=>Number(item.at)||0))};
  }
  function recordGameStayReward(game,diamonds,at=Date.now()){
    const key=gameStayStorageKey(),rows=loadGameStayRewards(currentUser&&currentUser.id);
    const challenge=loadChallengeState(),stage=Math.max(1,Math.min(100,challenge.stage||1));
    rows.push({gameId:game.id,gameName:game.name,diamonds,challengeName:CHALLENGE_NAMES[stage-1]||'Diamond Starter',at});
    try{localStorage.setItem(key,JSON.stringify(rows.slice(-1000)));}catch(e){}
  }
  function liveRankTime(timestamp){
    if(!timestamp)return '—';
    return new Date(timestamp).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
  }
  function renderBets(){
    const top=leaderboardEntries().slice(0,50),pageCount=Math.max(1,Math.ceil(top.length/10));
    liveRankPage=Math.min(Math.max(1,liveRankPage),pageCount);
    const rows=top.slice((liveRankPage-1)*10,liveRankPage*10);
    $('#betRows').innerHTML=rows.length?rows.map(item=>{
      const game=allDetailGames.find(candidate=>candidate.id===item.summary.bestGame.gameId),userId=esc(item.user.id);
      return `<tr><td class="live-rank-place">#${item.rank}</td><td><div class="live-rank-player"><img src="${esc(publicAccountAvatar(item.user))}" alt=""><span><button class="live-rank-player-link" type="button" data-open-player-id="${userId}">${esc(item.user.name||item.user.username)}</button><small>@${esc(item.user.username)}</small></span></div></td><td><div class="live-rank-game">${game?`<img src="${esc(gameImageURL(game.img))}" alt=""><button class="live-rank-game-link" type="button" data-open-player-game="${esc(game.id)}" data-player-context-user="${userId}">${esc(item.summary.bestGame.gameName)}</button>`:`<span>${esc(item.summary.bestGame.gameName)}</span>`}</div></td><td>${esc(item.summary.bestGame.lastChallenge||'—')}</td><td class="live-rank-diamonds">${formatCoins(item.points)} pts</td><td class="table-muted">${liveRankTime(item.summary.lastAt)}</td></tr>`;
    }).join(''):'<tr><td colspan="6" class="table-muted">No players have reached 1,000 rank points yet.</td></tr>';
    const pagination=$('#liveRankPagination');
    pagination.hidden=pageCount<=1;
    pagination.innerHTML=pageCount<=1?'':`<button class="leaderboard-page-button" type="button" data-live-rank-page="prev" ${liveRankPage===1?'disabled':''} aria-label="Previous page">‹</button>${Array.from({length:pageCount},(_,index)=>index+1).map(page=>`<button class="leaderboard-page-button${page===liveRankPage?' is-current':''}" type="button" data-live-rank-page="${page}" ${page===liveRankPage?'aria-current="page"':''}>${page}</button>`).join('')}<button class="leaderboard-page-button" type="button" data-live-rank-page="next" ${liveRankPage===pageCount?'disabled':''} aria-label="Next page">›</button>`;
  }
  function renderLeaderboardGameContext(game,userId){
    const panel=$('#leaderboardGameContext'),user=loadUsers().find(item=>item.id===userId);
    if(!panel||!user){if(panel)panel.hidden=true;return;}
    const events=loadGameStayRewards(user.id).filter(item=>item.gameId===game.id),earned=events.reduce((sum,item)=>sum+(Number(item.diamonds)||0),0),last=events.sort((a,b)=>Number(b.at)-Number(a.at))[0];
    const rank=leaderboardEntries().find(item=>item.user.id===user.id),roomIds=(()=>{try{const value=JSON.parse(localStorage.getItem(`${ROOM_OWNERSHIP_KEY}:${user.id}`)||'[]');return Array.isArray(value)?value:[];}catch(e){return [];}})();
    const owned=roomIds.map(getVipRoomById).filter(Boolean),claims=loadPublicRoomClaims(user.id),roomLabel=owned.length?` · ${owned.map(room=>`${roomDisplayName(room)} owner · ${room.badge}${claims[room.id]?` · ${claims[room.id].title}`:''}`).join(' · ')}`:'',state=readChallengeStateFor(user),level=accountLevel(state),levelTitle=CHALLENGE_NAMES[level-1]||'Diamond Starter';
    $('#leaderboardGamePlayerAvatar').src=publicAccountAvatar(user);
    $('#leaderboardGamePlayerName').textContent=`${user.name||user.username} (@${user.username})`;
    $('#leaderboardGamePlayerSummary').textContent=`${rank?`Rank #${rank.rank} · `:''}Level ${level} · ${levelTitle} · ${formatCoins(earned)} diamonds earned in ${game.name}${last?` · ${last.challengeName||'Diamond challenge'} · ${liveRankTime(last.at)}`:''}${roomLabel}`;
    panel.hidden=false;
    $('#leaderboardGameViewPlayer').dataset.playerId=user.id;
  }
  function openLeaderboardGame(game,userId,push=true){
    if(!game||!userId)return;
    openGame(game,false,userId);
    if(push)history.pushState({view:'leaderboard-game',id:game.id,userId},'',`#leaderboard-game/${encodeURIComponent(userId)}/${game.id}`);
  }
  function updateGameDetailStats(game){
    if(!game)return;
    const category=$('#detailCategory'),rating=$('#detailRatingValue'),count=$('#detailRatingCount'),players=$('#detailPlayers');
    if(category)category.textContent=displayGameCategory(game.category);
    if(rating)rating.textContent=game.rating||'New';
    if(count)count.textContent=String(game.ratingCount||0);
    if(players)players.textContent=Number(game.users||0).toLocaleString();
  }
  async function recordGamePlay(game=activeGame){
    if(!currentUser||!game?.id)return;
    try{const result=await apiPost('/api/account/game-play',{userId:currentUser.id,gameId:game.id});game.users=Number(result.users)||0;popularGameIds=new Set([...catalogGames].sort((a,b)=>(b.users||0)-(a.users||0)).slice(0,10).map(item=>item.id));renderTracks();renderRelated();renderCatalog();updateGameDetailStats(game);}catch(error){if(error.status===403)showToast(error.message);}
  }
  async function submitGameRating(value){
    if(!currentUser){openAuthModal('signin');showToast('Sign in to rate this game.');return;}
    try{const result=await apiPost('/api/account/game-rating',{userId:currentUser.id,gameId:activeGame.id,rating:Number(value)});await loadServerCatalog();const latest=allDetailGames.find(item=>item.id===activeGame.id);if(latest)activeGame=latest;updateGameDetailStats(activeGame);showToast(`Thanks — your ${value}-star rating was saved.`);}catch(error){showToast(error.message);}
  }
  function openGame(game, push=true, leaderboardUserId=null){
    if(detailView.hidden) gameReturnView=favoritesMode?'favorites':gamesView.hidden?'home':'games';
    activeGame=game; demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=false; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    $('#detailTitle').textContent=game.name; $('#detailProvider').textContent=game.provider;
    $('#detailCover').src=gameImageURL(game.img); $('#detailCover').alt=`${game.name} game artwork`;
    $('#detailDescription').innerHTML=safeRichHTML(game.desc);updateGameDetailStats(game);
    leaderboardGameContextUserId=leaderboardUserId;
    if(leaderboardUserId)renderLeaderboardGameContext(game,leaderboardUserId);else $('#leaderboardGameContext').hidden=true;
    syncFavoriteButtons();
    $('#demoTitle').textContent=`${game.name} — Preview`;updateGameSEO(game);
    $('#playGame').innerHTML='<span>▶</span> Play game';$('#playGameMain').innerHTML='<span>▶</span> Play game';
    setActiveNavigation(favoritesMode?'Favorites':'Games'); setGameChat(true);
    if(push)history.pushState({view:leaderboardUserId?'leaderboard-game':'game',id:game.id,userId:leaderboardUserId},'',leaderboardUserId?`#leaderboard-game/${encodeURIComponent(leaderboardUserId)}/${game.id}`:`/game/${encodeURIComponent(game.slug||game.id)}`);
    $('#mainContent').scrollTop=0;
    animatePage(detailView);
  }
  function goHome(push=true){
    favoritesMode=false;
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=false; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    setActiveNavigation('All games'); setGameChat(false);
    $('#sidebar').classList.remove('open'); $('#mobileMenu').setAttribute('aria-expanded','false');
    document.title='HyperPlay Arcade – Free Online Arcade Games & Game Lobby';const homeDescription=$('meta[name="description"]'),homeKeywords=$('meta[name="keywords"]'),homeCanonical=$('#canonicalUrl');if(homeDescription)homeDescription.content='Play free online arcade games in your browser. Browse top-rated titles like Hammer of Vulcan, The Knight King and The Dog House, climb the rankings and collect daily rewards on HyperPlay Arcade.';if(homeKeywords)homeKeywords.content='free online arcade games, play games online, browser games, arcade game lobby, free demo games, game rankings, daily rewards, HyperPlay Arcade';if(homeCanonical)homeCanonical.href=`${location.origin}/`;
    $('#mainContent').scrollTop=0;
    if(push) history.pushState({view:'home'},'','#home');
    animatePage(homeView);
  }
  function openCatalog(push=true,filter='all'){
    favoritesMode=false;
    $('#gamesEyebrow').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg> HyperPlay-Arcade GAME LIBRARY';
    $('#gamesTitle').innerHTML='Find your next<br /><span>favorite game.</span>';$('.games-art-label').lastChild.textContent=' PICK YOUR NEXT PLAY';$('#gamesDescription').textContent='Explore the full collection, discover a new favorite, and jump straight into the action.';$('#gamesStatsLabel').textContent='games to explore';$('#gamesStatsNote').textContent='Fresh picks added to the mix';$('#gamesToolbar').hidden=false;$('#favoritesEmpty').hidden=true;$('#favoritesPagination').hidden=true;$('#catalogEmpty').hidden=false;
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=false; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    activeCatalogFilter=catalogFilterLabels[filter]?filter:'all';catalogPage=1;search.value='';$('#catalogSearch').value='';
    $$('.games-category').forEach(button=>{const selected=button.dataset.catalogFilter===activeCatalogFilter;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
    setActiveNavigation('Games'); setGameChat(false);
    $('#sidebar').classList.remove('open'); $('#mobileMenu').setAttribute('aria-expanded','false');
    $('#mainContent').scrollTop=0; renderCatalog();
    if(push)history.pushState({view:'games',filter:activeCatalogFilter},'',activeCatalogFilter==='all'?'#games':`#games/${activeCatalogFilter}`);
    animatePage(gamesView);
  }
  function renderFavorites(){
    const ids=loadFavoriteIds(),query=(search.value||$('#catalogSearch').value||'').trim().toLowerCase();
    const saved=ids.map(id=>allDetailGames.find(game=>game.id===id)).filter(game=>game&&`${game.name} ${game.provider}`.toLowerCase().includes(query));
    const pageCount=Math.max(1,Math.ceil(saved.length/FAVORITES_PAGE_SIZE));favoritesPage=Math.min(Math.max(1,favoritesPage),pageCount);
    const pageItems=saved.slice((favoritesPage-1)*FAVORITES_PAGE_SIZE,favoritesPage*FAVORITES_PAGE_SIZE);
    $('#catalogGrid').innerHTML=pageItems.map(catalogCardMarkup).join('');$('#catalogGrid').hidden=pageItems.length===0;$('#catalogEmpty').hidden=true;$('#favoritesEmpty').hidden=saved.length>0;
    $('#catalogResultCount').textContent=saved.length;$('#catalogResultCount').setAttribute('aria-label',`${saved.length} favorite games`);$('#catalogHeading').textContent='Favorites';$('#gamesTotalCount').textContent=saved.length;$('#allGamesCount').textContent=saved.length;
    const nav=$('#favoritesPagination');nav.hidden=pageCount<=1;$('#favoritesPageLabel').textContent=`Page ${favoritesPage} of ${pageCount}`;$('#favoritesPrevious').disabled=favoritesPage<=1;$('#favoritesNext').disabled=favoritesPage>=pageCount;
    syncFavoriteButtons();
  }
  function openFavorites(push=true){
    openCatalog(false);favoritesMode=true;favoritesPage=1;activeCatalogFilter='all';$('#gamesEyebrow').innerHTML='<span aria-hidden="true">♥</span> YOUR GAME LIBRARY';$('#gamesTitle').innerHTML='Your saved<br /><span>favorites.</span>';$('.games-art-label').lastChild.textContent=' YOUR SAVED PICKS';$('#gamesDescription').textContent='Your saved games, all in one place. Add or remove favorites with the heart on any game.';$('#gamesStatsLabel').textContent='saved favorites';$('#gamesStatsNote').textContent='Your picks are saved in this browser';$('#gamesToolbar').hidden=true;$('#gamesResultsKicker').textContent='SAVED GAMES';$('#catalogHeading').textContent='Favorites';setActiveNavigation('Favorites');renderFavorites();
    if(push)history.pushState({view:'favorites'},'','#favorites');animatePage(gamesView);
  }
  function openAbout(push=true){
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=false; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    setActiveNavigation('About Us'); setGameChat(false);
    $('#sidebar').classList.remove('open'); $('#mobileMenu').setAttribute('aria-expanded','false');
    $('#mainContent').scrollTop=0;
    if(push) history.pushState({view:'about'},'','#about');
    animatePage(aboutView);
  }
  function openExchange(push=true){
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=false; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    setActiveNavigation(''); setGameChat(false);
    $('#sidebar').classList.remove('open'); $('#mobileMenu').setAttribute('aria-expanded','false');
    $('#mainContent').scrollTop=0;
    updateExchangeEstimate();
    updateWithdrawalUI();
    if(push) history.pushState({view:'exchange'},'','#exchange');
    animatePage(exchangeView);
  }
  function openRefer(push=true){
    demoGameView.hidden=true;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=false;profileView.hidden=true;achievementsView.hidden=true;transactionHistoryView.hidden=true;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;messagesView.hidden=true;$('#emptyState').hidden=true;
    setActiveNavigation('Refer & Earn'); setGameChat(false);
    $('#sidebar').classList.remove('open'); $('#mobileMenu').setAttribute('aria-expanded','false');
    $('#mainContent').scrollTop=0;
    if(push) history.pushState({view:'refer'},'','#refer');
    renderReferralDashboard();
    animatePage(referView);
  }
  function closeMobileNavigation(){
    $('#sidebar').classList.remove('open'); $('#mobileMenu').setAttribute('aria-expanded','false');
  }
  function openNews(push=true){
    demoGameView.hidden=true;newsView.hidden=false;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;achievementsView.hidden=true;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;messagesView.hidden=true;$('#emptyState').hidden=true;
    setActiveNavigation('News');setGameChat(false);closeMobileNavigation();$('#mainContent').scrollTop=0;
    newsPage=1;
    if(currentUser)syncLevelNews(loadChallengeState());
    markLevelNewsRead();
    renderLevelNews();
    if(push)history.pushState({view:'news'},'','#news');animatePage(newsView);
  }
  function openMessages(push=true,pendingPeerId=null){
    if(pendingPeerId){if(activeMessagePeerId!==pendingPeerId)stopOwnTyping();activeMessagePeerId=pendingPeerId;}
    else if(activeMessagePeerId&&currentUser&&!conversationWith(activeMessagePeerId).length){stopOwnTyping();activeMessagePeerId=null;}
    demoGameView.hidden=true;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;messagesView.hidden=false;friendDirectoryView.hidden=true;achievementsView.hidden=true;transactionHistoryView.hidden=true;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;$('#emptyState').hidden=true;
    setActiveNavigation('Messages');setGameChat(false);closeMobileNavigation();$('#mainContent').scrollTop=0;renderMessages();syncPrivateMessages({force:true});
    if(push)history.pushState({view:'messages'},'','#messages');animatePage(messagesView);
  }
  function openFriendDirectory(push=true){
    if(!currentUser){openAuthModal('signin');return;}
    stopOwnTyping();
    if(activeMessagePeerId&&!conversationWith(activeMessagePeerId).length)activeMessagePeerId=null;
    demoGameView.hidden=true;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;messagesView.hidden=true;friendDirectoryView.hidden=false;achievementsView.hidden=true;transactionHistoryView.hidden=true;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;$('#emptyState').hidden=true;
    setActiveNavigation('Messages');setGameChat(false);closeMobileNavigation();$('#mainContent').scrollTop=0;renderFriendDirectory();queuePresence({force:true});syncPrivateMessages({force:true});
    if(push)history.pushState({view:'find-friends'},'','#find-friends');animatePage(friendDirectoryView);
  }
  function openProfile(push=true){
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=false;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    setActiveNavigation('Profile'); setGameChat(false); closeMobileNavigation(); $('#mainContent').scrollTop=0; updateProfileFields();
    if(currentUser)refreshWithdrawalWalletStatus(true).catch(()=>{});
    maybeShowProfileReward();
    if(push) history.pushState({view:'profile'},'','#profile'); animatePage(profileView);
  }
  function openAchievements(push=true){
    demoGameView.hidden=true;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;achievementsView.hidden=false;transactionHistoryView.hidden=true;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;messagesView.hidden=true;$('#emptyState').hidden=true;
    setActiveNavigation('Profile');setGameChat(false);closeMobileNavigation();$('#mainContent').scrollTop=0;renderChallengeProfile();
    if(push)history.pushState({view:'achievements'},'','#achievements');animatePage(achievementsView);
  }
  function openTransferHistory(push=true){
    transactionReturnView=exchangeView.hidden?'profile':'exchange';
    demoGameView.hidden=true;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;achievementsView.hidden=true;transactionHistoryView.hidden=false;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;messagesView.hidden=true;$('#emptyState').hidden=true;
    setActiveNavigation('Profile');transactionHistoryView.hidden=false;setGameChat(false);closeMobileNavigation();$('#mainContent').scrollTop=0;transactionPage=1;renderTransactionHistory();
    if(push)history.pushState({view:'transactions'},'','#transactions');animatePage(transactionHistoryView);
  }
  function openRank(push=true){
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=false;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    setActiveNavigation('Rank System'); setGameChat(false); closeMobileNavigation(); $('#mainContent').scrollTop=0;
    if(push) history.pushState({view:'ranks'},'','#ranks'); renderLeaderboard(); animatePage(rankView);
  }
  function openVip(push=true){
    renderDiamondPackUsage();
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=false; supportView.hidden=true; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    setActiveNavigation('VIP Club'); setGameChat(false); closeMobileNavigation(); $('#mainContent').scrollTop=0;
    if(push) history.pushState({view:'vip'},'','#vip'); animatePage(vipView);
  }
  function openVipGames(push=true){
    openVip(false);
    if(push)history.pushState({view:'vip-games'},'','#vip-games');
    window.requestAnimationFrame(()=>$('#vipGames')?.scrollIntoView({behavior:'smooth',block:'start'}));
  }
  function openDiamondPackSection(){
    openVip(true);
    window.setTimeout(()=>$('#vipDiamondPacks')?.scrollIntoView({behavior:'smooth',block:'start'}),80);
  }
  function populateSupportIdentity(){
    const usernameField=$('#supportUsername'),emailField=$('#supportEmail');
    if(!usernameField||!emailField)return;
    usernameField.value=currentUser?.username||'';usernameField.readOnly=!!currentUser;
    emailField.value=currentUser?.email||'';emailField.readOnly=!!currentUser?.email;
  }
  function openSupport(push=true){
    demoGameView.hidden=true; newsView.hidden=true;homeView.hidden=true; gamesView.hidden=true; detailView.hidden=true; aboutView.hidden=true; exchangeView.hidden=true; referView.hidden=true; profileView.hidden=true;achievementsView.hidden=true; rankView.hidden=true;dailyView.hidden=true; vipView.hidden=true; supportView.hidden=false; vipRoomPage.hidden=true; messagesView.hidden=true; $('#emptyState').hidden=true;
    populateSupportIdentity();setActiveNavigation('Support'); setGameChat(false); closeMobileNavigation(); $('#mainContent').scrollTop=0;
    if(push) history.pushState({view:'support'},'','#support'); animatePage(supportView);
  }
  $('#supportForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type="submit"]'),status=$('#supportFormStatus'),payload={username:$('#supportUsername').value.trim(),email:$('#supportEmail').value.trim(),topic:$('#supportTopic').value,message:$('#supportMessage').value.trim()};if(currentUser)Object.assign(payload,{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash});button.disabled=true;status.textContent='Sending your message to the local support inbox…';status.classList.remove('is-error');try{await apiPost('/api/support/messages',payload);$('#supportMessage').value='';status.textContent='Message sent. The admin can review it in the Support inbox.';showToast('Your support message was saved.');}catch(error){status.textContent=error.status===404&&/API route not found/i.test(error.message)?'The support API was not found. Restart the updated Node server with all project files, then try again.':error.message||'Could not send the message. Please try again.';status.classList.add('is-error');}finally{button.disabled=false;}});
  function readChallengeStateFor(user){
    try{
      const raw=JSON.parse(localStorage.getItem(`${CHALLENGE_STORAGE_KEY}:${user.id}`)||'null');
      if(!raw||typeof raw!=='object')return null;
      const achievements=Array.isArray(raw.achievements)?raw.achievements:[],savedPoints=Number(raw.rankPoints);
      const legacyPoints=achievements.reduce((sum,item)=>sum+(Number(item?.rankPoints)||Number(item?.challenge)*100||0),0);
      return {stage:Math.max(1,Math.min(101,Math.floor(Number(raw.stage)||1))),progress:Math.max(0,Number(raw.progress)||0),rankPoints:Number.isFinite(savedPoints)?Math.max(0,savedPoints):legacyPoints,achievements};
    }catch(e){return null;}
  }
  const accountLevel=state=>Math.min(100,Math.max(1,state?state.stage:1));
  function leaderboardEntries(){
    const rows=loadUsers().map(user=>{
      const state=readChallengeStateFor(user),level=accountLevel(state),target=challengeTarget(level);
      const points=Math.max(0,Number(state?.rankPoints)||0);if(points<1000)return null;
      const summary=gameStaySummary(user.id)||{totalDiamonds:0,bestGame:{gameId:'',gameName:'—',diamonds:0,lastAt:0,lastChallenge:''},lastAt:0};
      return {user,summary,points,rank:0,level,pct:state&&state.stage>100?100:Math.min(100,(state?.progress||0)/target*100)};
    }).filter(Boolean);
    rows.sort((a,b)=>b.points-a.points||b.summary.lastAt-a.summary.lastAt||String(a.user.username).localeCompare(String(b.user.username)));
    rows.forEach((row,index)=>{row.rank=index+1;});
    return rows;
  }
  function renderLeaderboard(){
    const all=leaderboardEntries(),top=all.slice(0,50),pageCount=Math.max(1,Math.ceil(top.length/10));
    leaderboardPage=Math.min(Math.max(1,leaderboardPage),pageCount);
    const pageRows=top.slice((leaderboardPage-1)*10,leaderboardPage*10),me=currentUser?top.find(row=>row.user.id===currentUser.id):null;
    $('#leaderboardPeriod').textContent=top.length?`Top ${top.length} of ${all.length} qualified players · 1,000+ rank points · Page ${leaderboardPage} of ${pageCount}`:'Reach 1,000 rank points to appear in the rankings.';
    const rowHtml=row=>{
      const you=currentUser&&row.user.id===currentUser.id,game=allDetailGames.find(item=>item.id===row.summary.bestGame.gameId),time=new Date(row.summary.lastAt);
      const userId=esc(row.user.id),playerName=esc(row.user.name||row.user.username);
      return `<div class="leaderboard-row${you?' is-you':''}"><span class="leaderboard-place ${row.rank<=3?'podium-'+row.rank:''}">${String(row.rank).padStart(2,'0')}</span><span class="leaderboard-player"><img src="${esc(publicAccountAvatar(row.user))}" alt=""><span><button class="leaderboard-player-link" type="button" data-open-player-id="${userId}">${playerName}${you?' · YOU':''}</button><small>@${esc(row.user.username)}</small></span></span><span class="leaderboard-game">${game?`<img src="${esc(gameImageURL(game.img))}" alt=""><button class="leaderboard-game-link" type="button" data-open-player-game="${esc(game.id)}" data-player-context-user="${userId}">${esc(row.summary.bestGame.gameName)}</button>`:`<b>${esc(row.summary.bestGame.gameName)}</b>`}</span><span class="leaderboard-challenge">${esc(row.summary.bestGame.lastChallenge||'—')}</span><span class="leaderboard-diamonds">${formatCoins(row.points)} pts</span><time class="leaderboard-time" datetime="${time.toISOString()}" title="${time.toLocaleString()}">${liveRankTime(row.summary.lastAt)}</time></div>`;
    };
    $('#leaderboardRows').innerHTML=pageRows.length?pageRows.map(rowHtml).join(''):'<p class="message-empty">No ranked players yet.</p>';
    const pagination=$('#leaderboardPagination');
    pagination.hidden=pageCount<=1;
    pagination.innerHTML=pageCount<=1?'':`<button class="leaderboard-page-button" type="button" data-leaderboard-page="prev" ${leaderboardPage===1?'disabled':''} aria-label="Previous page">‹</button>${Array.from({length:pageCount},(_,index)=>index+1).map(page=>`<button class="leaderboard-page-button${page===leaderboardPage?' is-current':''}" type="button" data-leaderboard-page="${page}" ${page===leaderboardPage?'aria-current="page"':''}>${page}</button>`).join('')}<button class="leaderboard-page-button" type="button" data-leaderboard-page="next" ${leaderboardPage===pageCount?'disabled':''} aria-label="Next page">›</button>`;
    renderBets();
    {const crown=$('.rank-crown'),hp=$('#rankHeroPortrait');if(crown&&hp){if(currentUser){hp.src=publicAccountAvatar(currentUser);crown.classList.add('has-portrait');}else crown.classList.remove('has-portrait');}}
    const st=currentUser?readChallengeStateFor(currentUser):null,set=(id,text)=>{const el=$(id);if(el)el.textContent=text;};
    const myRankPoints=currentUser?Math.max(0,Number(readChallengeStateFor(currentUser)?.rankPoints)||0):0;
    set('#rankPosition',me?`#${me.rank} · ${formatCoins(me.points)} rank points`:(currentUser?`${formatCoins(myRankPoints)} rank points · ${myRankPoints>=1000?'Outside top 50':'1,000 needed'}`:'Sign in to get ranked'));
    set('#rankMedal',st?`L${accountLevel(st)}`:'—');
    if(st){
      const lvl=accountLevel(st),done=st.stage>100,target=challengeTarget(lvl),progress=done?target:Math.min(st.progress,target),pct=Math.round(progress/target*100);
      set('#rankMilestoneTitle',done?'All 100 levels complete':`Level ${lvl} → Level ${lvl+1}`);
      set('#rankMilestoneNote',done?'You reached the top level.':`${formatCoins(target-progress)} more diamonds to reach Level ${lvl+1}.`);
      set('#rankMilestoneStart',`${formatCoins(progress)} diamonds`);set('#rankMilestoneEnd',`${formatCoins(target)} diamonds`);set('#rankMilestonePercent',`${pct}%`);
      $('#rankMilestoneBar').style.width=`${pct}%`;
    }else{
      set('#rankMilestoneTitle','Sign in to track your level');set('#rankMilestoneNote','Your level and progress appear here once you are signed in.');
      set('#rankMilestoneStart','');set('#rankMilestoneEnd','');set('#rankMilestonePercent','0%');$('#rankMilestoneBar').style.width='0%';
    }
  }
  function loadPublicRoomOwnership(userId){
    try{const saved=JSON.parse(localStorage.getItem(`${ROOM_OWNERSHIP_KEY}:${userId}`)||'[]');return Array.isArray(saved)?saved.filter(id=>Object.values(VIP_ROOM_DETAILS).some(room=>room.id===id)):[];}catch(e){return [];}
  }
  function loadPublicRoomClaims(userId){
    try{const saved=JSON.parse(localStorage.getItem(`${ROOM_CLAIMS_KEY}:${userId}`)||'{}'),result={};if(saved&&typeof saved==='object'&&!Array.isArray(saved))Object.entries(saved).forEach(([id,item])=>{if(Object.values(VIP_ROOM_DETAILS).some(room=>room.id===id)&&item&&[...CHALLENGE_REWARDS,...ROOM_CHARACTERS].some(reward=>reward.image===item.image))result[id]={title:item.title,image:item.image};});return result;}catch(e){return {};}
  }
  function handleLeaderboardLinkClick(event){
    const playerButton=event.target.closest('[data-open-player-id]');
    if(playerButton){openPublicPlayerProfile(playerButton.dataset.openPlayerId);return;}
    const gameButton=event.target.closest('[data-open-player-game]');
    if(gameButton){const game=allDetailGames.find(item=>item.id===gameButton.dataset.openPlayerGame);if(game)openLeaderboardGame(game,gameButton.dataset.playerContextUser);}
  }
  function renderPublicPlayerProfile(user){
    const state=readChallengeStateFor(user),level=accountLevel(state),raw=(()=>{try{return JSON.parse(localStorage.getItem(`${CHALLENGE_STORAGE_KEY}:${user.id}`)||'{}');}catch(e){return {};}})();
    const summary=gameStaySummary(user.id),rank=leaderboardEntries().find(item=>item.user.id===user.id),title=CHALLENGE_NAMES[level-1]||'Diamond Starter';
    $('#publicPlayerAvatar').src=publicAccountAvatar(user);
    $('#publicPlayerName').textContent=user.name||user.username;
    $('#publicPlayerUsername').textContent=`@${user.username}`;
    $('#publicPlayerRank').textContent=rank?`RANK #${rank.rank} · COMMUNITY PLAYER`:'COMMUNITY PLAYER';
    $('#publicPlayerLevel').textContent=`L${level}`;
    $('#publicPlayerLevelTitle').textContent=raw.challengeAvatarName||title;
    const profileDiamonds=parseWallet(localStorage.getItem(walletKey(user.id)))??parseWallet(user.diamonds)??DEFAULT_DEMO_BALANCE;
    $('#publicPlayerDiamonds').textContent=`${formatCoins(profileDiamonds)} ◆`;
    $('#publicPlayerBestGame').textContent=summary?.bestGame?.gameName||'No game activity yet';
    const owned=loadPublicRoomOwnership(user.id),claims=loadPublicRoomClaims(user.id),rooms=$('#publicPlayerRoomList');
    rooms.innerHTML=owned.length?owned.map(id=>{
      const room=getVipRoomById(id),claim=claims[id],image=claim?.image||publicAccountAvatar(user),character=claim?.title||raw.roomAvatarName||'Character not claimed';
      if(!room)return '';
      return `<article class="public-player-room-card"><img src="${esc(image)}" alt="${esc(character)}"><div><small>ROOM OWNER · ${esc(room.category.split(' · ')[0])}</small><b>${esc(roomDisplayName(room))}</b><span>${esc(room.badge)} · ${esc(character)} · +${room.challengeLevels} room levels</span></div></article>`;
    }).join(''):'<div class="public-player-empty">No VIP room purchases are recorded for this player yet.</div>';
    const history=loadGameStayRewards(user.id).sort((a,b)=>Number(b.at)-Number(a.at)).slice(0,30),list=$('#publicPlayerHistory');
    list.innerHTML=history.length?history.map(item=>{
      const game=allDetailGames.find(candidate=>candidate.id===item.gameId),label=game?.name||item.gameName,date=new Date(Number(item.at));
      return `<article class="public-player-history-row"><button class="public-player-game-link" type="button" ${game?`data-open-player-game="${esc(game.id)}" data-player-context-user="${esc(user.id)}"`:''}>${esc(label)}</button><small>${esc(item.challengeName||'Diamond challenge')}</small><time datetime="${date.toISOString()}">${date.toLocaleString()}</time><strong>+${formatCoins(item.diamonds)} ◆</strong></article>`;
    }).join(''):'<div class="public-player-empty">No game reward history yet.</div>';
  }
  function openPublicPlayerProfile(userId,push=true){
    const user=loadUsers().find(item=>item.id===userId);
    if(!user){showToast('This player profile is not available in this browser.');openRank(false);return;}
    demoGameView.hidden=true;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;messagesView.hidden=true;friendDirectoryView.hidden=true;achievementsView.hidden=true;transactionHistoryView.hidden=true;rankView.hidden=true;dailyView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;$('#emptyState').hidden=true;
    setActiveNavigation('Rank System');setGameChat(false);closeMobileNavigation();
    publicPlayerView.hidden=false;$('#mainContent').scrollTop=0;renderPublicPlayerProfile(user);
    if(push)history.pushState({view:'player',id:user.id},'',`#player/${encodeURIComponent(user.id)}`);
    animatePage(publicPlayerView);
  }
  const DAILY_KEY='kikabet-daily-battle-v1',DAILY_LOCK_MS=24*60*60*1000,DAILY_LOW=[10,15,20,25,30],DAILY_HIGH=[35,40,45,50];
  let dailyLockedShown=null,dailyShuffleTimer=null;
  const dailyStorageKey=()=>`${DAILY_KEY}:${currentUser?currentUser.id:'guest'}`;
  function loadDailyState(){try{const s=JSON.parse(localStorage.getItem(dailyStorageKey())||'null');return s&&Number.isFinite(Number(s.at))?{at:Number(s.at),prize:Number(s.prize)||0,image:typeof s.image==='string'?s.image:ROOM_CHARACTERS[0].image,index:Number.isInteger(s.index)?s.index:0}:null;}catch(e){return null;}}
  function saveDailyState(s){try{localStorage.setItem(dailyStorageKey(),JSON.stringify(s));return true;}catch(e){return false;}}
  function dailyRemaining(){const s=loadDailyState();return s?Math.max(0,s.at+DAILY_LOCK_MS-Date.now()):0;}
  function rollDailyPrize(){return secureRandomInt(100)<20?DAILY_HIGH[secureRandomInt(DAILY_HIGH.length)]:DAILY_LOW[secureRandomInt(DAILY_LOW.length)];}
  function dailyCardMarkup(i){return `<button type="button" class="daily-card" style="--card-index:${i}" data-daily-card="${i}" aria-label="Sealed bottle ${i+1}, tap to reveal"><span class="daily-card-inner"><span class="daily-face daily-front"><span class="daily-card-index">BOTTLE ${String(i+1).padStart(2,'0')}</span><span class="daily-card-orbit" aria-hidden="true"></span><img src="assets/promo-daily-art.png" alt=""><span class="daily-card-action"><i aria-hidden="true"></i> TAP TO REVEAL</span></span><span class="daily-face daily-back"><span class="daily-card-index">YOUR PRIZE</span><img class="daily-prize-art" alt=""><b class="daily-prize-amount"></b><small>DIAMONDS</small></span></span></button>`;}
  function showDailyPrize(card,prize,image){
    card.querySelector('.daily-prize-art').src=image;card.querySelector('.daily-prize-amount').textContent=String(prize);
    card.classList.add('is-picked');requestAnimationFrame(()=>card.classList.add('is-flipped'));
    $$('#dailyBoard .daily-card').forEach(c=>{c.disabled=true;if(c!==card)c.classList.add('is-dim');});
    const res=$('#dailyResult');res.hidden=false;res.innerHTML=`<b>You won ${prize} Diamonds</b><span>${prize>=35?'High reward! ':''}Added to your wallet and your challenge progress.</span>`;
  }
  function updateDailyStatus(){
    const remaining=dailyRemaining(),locked=remaining>0;
    $('#dailyStatus').textContent=locked?`Next bottle in ${formatRoomTime(remaining)}`:'Choose your bottle';
    $('#dailyStatus').classList.toggle('is-ready',!locked);
    if(dailyLockedShown===true&&!locked&&!dailyView.hidden)renderDaily(true);
  }
  function renderDaily(spin=false){
    if(!currentUser)return;
    const board=$('#dailyBoard'),state=loadDailyState(),locked=dailyRemaining()>0;
    if(dailyShuffleTimer){clearTimeout(dailyShuffleTimer);dailyShuffleTimer=null;}
    board.innerHTML=[0,1,2,3,4,5].map(dailyCardMarkup).join('');$('#dailyResult').hidden=true;board.classList.remove('is-spinning');
    dailyLockedShown=locked;
    if(locked&&state){showDailyPrize(board.children[Math.min(5,Math.max(0,state.index))],state.prize,state.image);}
    else if(spin&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      board.classList.add('is-spinning');$$('#dailyBoard .daily-card').forEach(c=>c.disabled=true);
      dailyShuffleTimer=window.setTimeout(()=>{dailyShuffleTimer=null;board.classList.remove('is-spinning');if(dailyRemaining()===0)$$('#dailyBoard .daily-card').forEach(c=>c.disabled=false);},2000);
    }
    updateDailyStatus();
  }
  function pickDailyCard(card){
    if(!currentUser||card.disabled||dailyRemaining()>0)return;
    const prize=rollDailyPrize(),image=ROOM_CHARACTERS[secureRandomInt(ROOM_CHARACTERS.length)].image,index=Number(card.dataset.dailyCard);
    if(!saveDailyState({at:Date.now(),prize,image,index})){showToast('Could not save your pick. Try again.');return;}
    demoBalance=Math.round((demoBalance+prize)*100)/100;saveDemoBalance();addDiamondEarning(prize,'Daily Battle');
    dailyLockedShown=true;showDailyPrize(card,prize,image);updateDailyStatus();
    showToast(`${prize} diamonds added to your wallet.`);
  }
  function openDaily(push=true){
    demoGameView.hidden=true;newsView.hidden=true;homeView.hidden=true;gamesView.hidden=true;detailView.hidden=true;aboutView.hidden=true;exchangeView.hidden=true;referView.hidden=true;profileView.hidden=true;messagesView.hidden=true;achievementsView.hidden=true;transactionHistoryView.hidden=true;rankView.hidden=true;vipView.hidden=true;supportView.hidden=true;vipRoomPage.hidden=true;dailyView.hidden=false;$('#emptyState').hidden=true;
    setActiveNavigation('All games');setGameChat(false);closeMobileNavigation();$('#mainContent').scrollTop=0;renderDaily(true);
    if(push)history.pushState({view:'daily'},'','#daily');animatePage(dailyView);
  }
  function formatUSD(amount){return Number(amount||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function withdrawalRequestsStorageKey(){return `${WITHDRAWAL_REQUESTS_KEY}:${currentUser&&currentUser.id||'guest'}`;}
  function loadWithdrawalRequests(){
    try{
      const rows=JSON.parse(localStorage.getItem(withdrawalRequestsStorageKey())||'[]');
      return Array.isArray(rows)?rows.filter(item=>item&&Number.isSafeInteger(Number(item.diamonds??item.coins))&&Number(item.diamonds??item.coins)>0&&Number.isFinite(Number(item.at))).map(item=>({...item,diamonds:Number(item.diamonds??item.coins)})):[];
    }catch(e){return [];}
  }
  function getUsdtWallet(){
    const address=String(currentUser?withdrawalWalletState.approvedAddress||'':'').trim(),network=String(currentUser?withdrawalWalletState.approvedNetwork||'':'').trim();
    return address&&['TRC20','ERC20','BEP20'].includes(network)?{address,network,connected:true}:{address:'',network:'',connected:false};
  }
  function maskWalletAddress(address){return address.length>12?`${address.slice(0,6)}…${address.slice(-5)}`:address;}
  function renderWithdrawalStatus(){
    const status=$('#withdrawalStatus');if(!status)return;
    const requests=loadWithdrawalRequests(),latest=requests[0],host=$('#withdrawalRequestList');
    status.textContent=latest?`Latest request ${latest.id||'saved'} · ${latest.status||'pending'} · payment is due within 7 business days after approval. Diamonds are held; rejected requests are refunded.`:'No withdrawal requests yet.';
    const historyButton=$('#viewPaymentHistory');if(historyButton){const count=currentUser?allDiamondActivity(currentUser.id).length:0;historyButton.hidden=count===0;historyButton.innerHTML=`View payment history <span>${count}</span><b aria-hidden="true">→</b>`;}
    if(!host)return;
    host.innerHTML=requests.length?requests.map(item=>{
      const username=item.username||currentUser?.username||'user',network=item.network||'USDT',address=item.address||getUsdtWallet().address||'',payload=`KIKA|${item.id||'REQUEST'}|${username}|${item.diamonds}|${item.usd||formatUSD(item.diamonds*USD_PER_COIN)}|${network}|${address}|${item.status||'pending'}`;
      let qr='';try{qr=window.KikaQR?.svg(payload)||'';}catch(e){try{qr=window.KikaQR?.svg(`KIKA|${item.id||'REQUEST'}|${username}|${item.diamonds}|${item.status||'pending'}`)||'';}catch(ignore){}}
      const statusClass=String(item.status||'pending').toLowerCase().replace(/[^a-z-]/g,'');
      const timeline=item.paymentDueAt?`Expected by ${new Date(Number(item.paymentDueAt)).toLocaleDateString()} · within 7 business days after approval`:'Within 7 business days after approval';
      return `<article class="user-withdrawal-request"><div class="user-request-top"><span><b>${esc(item.id||'Local request')}</b><small>${esc(new Date(Number(item.at)).toLocaleString())} · ${esc(network)} · ${esc(address)}</small></span><span class="user-request-status ${statusClass}">${esc(item.status||'pending')}</span></div><div class="user-request-summary"><b>${formatCoins(item.diamonds)} diamonds</b><span>$${formatUSD(item.usd||item.diamonds*USD_PER_COIN)} estimated</span><small>${esc(timeline)}</small></div>${item.adminNote?`<p class="user-request-note">Admin note: ${esc(item.adminNote)}</p>`:''}<details class="user-request-details"><summary>Request details &amp; receipt QR</summary><div class="user-request-info"><span>Account <b>@${esc(username)}</b></span><span>USDT Network <b>${esc(network)}</b></span><span>Address <b>${esc(address)}</b></span><span>Unique request ID <b>${esc(item.id||'—')}</b></span><span>Status <b>${esc(item.status||'pending')}</b></span></div>${qr?`<div class="user-request-qr">${qr}</div>`:''}</details></article>`;
    }).join(''):'<p class="withdrawal-empty">Your submitted requests will stay here. You cannot delete a submitted request.</p>';
  }
  function updateWithdrawalUI(){
    const input=$('#withdrawalAmount');if(!input)return;
    const balance=Math.floor(Math.max(0,demoBalance)),wallet=getUsdtWallet();
    input.min=String(withdrawalMinimum);input.placeholder=`Minimum ${formatCoins(withdrawalMinimum)}`;input.max=String(balance);
    const minLabel=$('#withdrawalMinimumLabel');if(minLabel)minLabel.textContent=`${formatCoins(withdrawalMinimum)} diamonds minimum`;
    if(balance>=withdrawalMinimum&&!input.value)input.value=String(withdrawalMinimum);
    const amount=Number(input.value),valid=Number.isSafeInteger(amount)&&amount>=withdrawalMinimum&&amount<=balance;
    const balanceValue=$('#exchangeBalanceValue');if(balanceValue)balanceValue.textContent=`≈ $${formatUSD(demoBalance*USD_PER_COIN)} USD`;
    const estimate=$('#withdrawalUsdValue');if(estimate)estimate.textContent=`$${formatUSD(valid?amount*USD_PER_COIN:0)}`;
    const walletLabel=$('#withdrawalWalletLabel'),walletDetail=$('#withdrawalWalletDetail'),walletStatus=$('#withdrawalWalletStatus');
    if(walletLabel)walletLabel.textContent=wallet.connected?'Approved USDT wallet':'USDT wallet needs approval';
    if(walletDetail)walletDetail.textContent=wallet.connected?`${maskWalletAddress(wallet.address)} · ${wallet.network} · admin approved`:(withdrawalWalletState.pending?'Your new address is awaiting admin approval.':'Add a wallet in Profile and wait for admin approval.');
    if(walletStatus)walletStatus.classList.toggle('is-connected',wallet.connected);
    const eligibility=$('#withdrawalEligibility');
    if(eligibility){
      eligibility.textContent=!wallet.connected?(withdrawalWalletState.pending?'Your wallet change is pending admin approval. Withdrawal requests are unavailable until a wallet is approved.':'Save a withdrawal wallet in Profile. It can be used only after admin approval. This prototype does not transfer USDT.')
        :balance<MIN_WITHDRAWAL_COINS?`Not eligible yet. You have ${formatCoins(balance)} diamonds (≈ $${formatUSD(balance*USD_PER_COIN)}); collect ${formatCoins(MIN_WITHDRAWAL_COINS-balance)} more to reach the ${formatCoins(MIN_WITHDRAWAL_COINS)}-diamond minimum.`
        :`Threshold reached. Your balance is ${formatCoins(balance)} diamonds (≈ $${formatUSD(balance*USD_PER_COIN)}). Submit a withdrawal request for any whole amount from ${formatCoins(MIN_WITHDRAWAL_COINS)} up to your balance.`;
    }
    input.setAttribute('aria-invalid',String(input.value!==''&&!valid));
    const submit=$('#withdrawalSubmit');if(submit){submit.disabled=!(wallet.connected&&valid&&$('#withdrawalAgree').checked);submit.textContent=valid?`Request ${formatCoins(amount)} diamonds · $${formatUSD(amount*USD_PER_COIN)}`:'Exchange diamonds';}
    renderWithdrawalStatus();
  }
  function updateExchangeEstimate(){
    const amount=Math.max(0,Number(demoBalance)||0),formatted=formatCoins(amount),value=formatUSD(amount*USD_PER_COIN);
    const diamonds=$('#coinAmountDisplay'),usd=$('#usdAmount');if(diamonds)diamonds.textContent=formatted;if(usd)usd.textContent=value;
    const available=$('#exchangeBalanceDisplay');if(available)available.textContent=formatted;
    const help=$('#coinAmountHelp');if(help)help.textContent='This read-only balance updates automatically from your wallet.';
    const error=$('#exchangeError');if(error)error.hidden=true;
    const result=$('#exchangeResult');if(result)result.hidden=true;
    updateWithdrawalUI();
    return true;
  }
  function animatePage(el){
    if(friendDirectoryView&&el!==friendDirectoryView)friendDirectoryView.hidden=true;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if(window.gsap){gsap.fromTo(el,{opacity:0,y:10},{opacity:1,y:0,duration:.38,ease:'power2.out'});}
    else {el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter');}
  }
  function makeReferralCode(users,excludeId=''){
    const used=new Set(users.filter(user=>user.id!==excludeId).map(user=>String(user.referralCode||'').toUpperCase()));
    let code='';
    do{
      const bytes=new Uint8Array(4);
      if(window.crypto&&window.crypto.getRandomValues)window.crypto.getRandomValues(bytes);
      else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
      code='KIKA-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
    }while(used.has(code));
    return code;
  }
  function getReferralCode(user=currentUser){
    if(!user?.id)return '';
    const users=loadUsers(),index=users.findIndex(item=>item.id===user.id);
    if(index<0)return user.referralCode||'';
    const owner=users[index],valid=/^KIKA-[A-F0-9]{8}$/.test(String(owner.referralCode||'').toUpperCase());
    const collision=valid&&users.some((item,i)=>i!==index&&String(item.referralCode||'').toUpperCase()===String(owner.referralCode).toUpperCase());
    if(!valid||collision){
      let legacy='';
      try{legacy=localStorage.getItem(REFERRAL_LEGACY_KEY)||'';}catch(e){}
      const legacyUsed=users.some((item,i)=>i!==index&&String(item.referralCode||'').toUpperCase()===legacy.toUpperCase());
      owner.referralCode=/^KIKA-[A-F0-9]{8}$/.test(legacy.toUpperCase())&&!legacyUsed?legacy.toUpperCase():makeReferralCode(users,owner.id);
      users[index]=owner;saveUsers(users);
    }
    if(currentUser?.id===owner.id)currentUser=owner;
    return owner.referralCode;
  }
  function ensureAllReferralCodes(){
    let users=loadUsers();
    if(!users.length)return;
    const next=users.map(user=>({...user}));
    const ordered=currentUser?[...next.filter(user=>user.id===currentUser.id),...next.filter(user=>user.id!==currentUser.id)]:next;
    const used=new Set();
    ordered.forEach(user=>{
      let code=String(user.referralCode||'').toUpperCase();
      if(!/^KIKA-[A-F0-9]{8}$/.test(code)||used.has(code)){
        let legacy='';
        try{legacy=localStorage.getItem(REFERRAL_LEGACY_KEY)||'';}catch(e){}
        if(user.id===currentUser?.id&&/^KIKA-[A-F0-9]{8}$/.test(legacy.toUpperCase())&&!used.has(legacy.toUpperCase()))code=legacy.toUpperCase();
        else code=makeReferralCode([...next.filter(item=>item.id!==user.id),...ordered.filter(item=>item.id!==user.id)],user.id);
        user.referralCode=code;
      }
      used.add(code);
    });
    if(next.some((user,i)=>user.referralCode!==users[i].referralCode))saveUsers(next);
    if(currentUser)currentUser=next.find(user=>user.id===currentUser.id)||currentUser;
  }
  function captureReferralCodeFromUrl(){
    try{
      const code=new URL(window.location.href).searchParams.get('ref');
      if(code&&/^KIKA-[A-F0-9]{8}$/i.test(code))sessionStorage.setItem(REFERRAL_PENDING_KEY,code.toUpperCase());
    }catch(e){}
  }
  let referralPage=1, referralServerCode='', referralBusy=false, referralRequestedPage=1;
  function getReferralLink(){
    if(!referralServerCode)return '';
    const url=new URL('/refer',window.location.origin);
    url.searchParams.set('ref',referralServerCode);
    return url.toString();
  }
  async function renderReferralDashboard(page=referralPage){
    if(!currentUser)return;
    referralRequestedPage=page;
    if(referralBusy)return;
    referralBusy=true;
    const userId=currentUser.id;
    try{
      const data=await apiPost('/api/account/referrals',{id:userId,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,page});
      if(currentUser?.id!==userId)return;
      referralServerCode=data.code;referralPage=data.page;
      $('#referralInvitedCount').textContent=String(data.invited).padStart(2,'0');
      $('#referralPendingCount').textContent=String(data.pending).padStart(2,'0');
      $('#referralEarnedCount').textContent=`${formatCoins(data.earned)} diamonds`;
      $('#referralLink').value=getReferralLink();
      const list=$('#referralFriendsList'),nav=$('#referralPagination');
      if(!data.friends.length)list.innerHTML='<div class="referral-friends-empty">No friends have joined through your link yet. Share it to start earning diamonds.</div>';
      else list.innerHTML=data.friends.map(friend=>{
        const name=friend.name||friend.username||'New player',initials=name.trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase()||'U';
        const joinedLabel=new Date(Number(friend.joinedAt)).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
        const paid=friend.status==='paid';
        return `<article class="referral-friend-row"><span class="referral-friend-avatar">${esc(initials)}</span><span class="referral-friend-info"><b>${esc(name)}</b><small>@${esc(friend.username||'player')} · joined ${esc(joinedLabel)}</small></span><span class="referral-friend-reward ${paid?'is-paid':'is-pending'}">${paid?'Done · +100 diamonds':'Pending'}</span></article>`;
      }).join('');
      nav.hidden=data.pages<=1;
      const pages=[];for(let i=1;i<=data.pages;i++)if(i===1||i===data.pages||Math.abs(i-data.page)<=2)pages.push(i);
      const numberButtons=pages.map((n,i)=>`${i&&n>pages[i-1]+1?'<span aria-hidden="true">…</span>':''}<button type="button" data-referral-page="${n}" ${n===data.page?'class="is-current" aria-current="page"':''} aria-label="Page ${n}">${n}</button>`).join('');
      nav.innerHTML=`<button type="button" data-referral-page="${data.page-1}" ${data.page===1?'disabled':''}>Previous</button>${numberButtons}<button type="button" data-referral-page="${data.page+1}" ${data.page===data.pages?'disabled':''}>Next</button><span>Page ${data.page} of ${data.pages}</span>`;
      // Re-read server balance using the existing guarded synchronization path.
      await syncServerAccount(currentUser);await refreshServerRecords();
    }catch(error){
      if(currentUser?.id===userId&&!referralServerCode)$('#referralFriendsList').innerHTML='<div class="referral-friends-empty">Unable to load referrals. Please check your connection and try again.</div>';
    }finally{
      referralBusy=false;
      if(currentUser?.id===userId&&referralRequestedPage!==page)renderReferralDashboard(referralRequestedPage);
    }
  }
  // Old browser-only rewards are deliberately disabled: server records are authoritative.
  function processPendingReferralRewards(){return false;}
  const TYPING_EXPIRE_MS=15000;
  const liveTypingPeers=new Map();
  let ownTypingLastSentAt=0;
  function stopOwnTyping(peerId=ownTypingPeerId){
    const target=peerId||ownTypingPeerId;
    if(target&&currentUser){apiPost('/api/account/messages',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,action:'typing',peerId:target,tabId:presenceTabId,typing:false}).catch(()=>{});}
    if(target===ownTypingPeerId){ownTypingPeerId=null;ownTypingLastSentAt=0;}
  }
  function publishOwnTypingStatus(peerId){
    if(!currentUser||!peerId||Date.now()-ownTypingLastSentAt<3500)return;
    ownTypingLastSentAt=Date.now();
    apiPost('/api/account/messages',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,action:'typing',peerId,tabId:presenceTabId,typing:true}).catch(()=>{});
  }
  function updateOwnTypingStatus(){
    const input=$('#messageComposerText'),peerId=activeMessagePeerId;
    if(!currentUser||!peerId||messagesView.hidden||!input||!input.value.trim()){stopOwnTyping();return;}
    if(ownTypingPeerId&&ownTypingPeerId!==peerId)stopOwnTyping();
    ownTypingPeerId=peerId;
    publishOwnTypingStatus(peerId);
  }
  function refreshOwnTypingStatus(){
    if(!ownTypingPeerId)return;
    const input=$('#messageComposerText');
    if(!currentUser||messagesView.hidden||!input||!input.value.trim()||activeMessagePeerId!==ownTypingPeerId){stopOwnTyping();return;}
    publishOwnTypingStatus(ownTypingPeerId);
  }
  function isPeerTyping(peerId){
    if(!currentUser||!peerId)return false;
    const stamp=liveTypingPeers.get(peerId)||0;
    if(stamp&&Date.now()-stamp>=TYPING_EXPIRE_MS)liveTypingPeers.delete(peerId);
    const serverNow=privateMessageServerTime?privateMessageServerTime+(Date.now()-privateMessageReceivedAt):Date.now();
    return Number.isFinite(stamp)&&serverNow-stamp<TYPING_EXPIRE_MS;
  }
  function syncGlobalTypingIndicator(){
    const banner=$('#globalTypingIndicator'),name=$('#globalTypingName');
    if(!banner||!currentUser)return;
    const peer=directoryUsers().filter(user=>user.id!==currentUser.id&&isPeerTyping(user.id)).sort((a,b)=>(liveTypingPeers.get(b.id)||0)-(liveTypingPeers.get(a.id)||0))[0];
    const visible=!!peer&&(messagesView.hidden||activeMessagePeerId!==peer.id);
    banner.hidden=!visible;
    if(visible){banner.dataset.peerId=peer.id;if(name)name.textContent=peer.name||peer.username||'Player';}
  }
  function syncTypingConversationPreviews(){
    $$('#messageConversationList [data-message-peer]').forEach(item=>{
      const id=item.dataset.messagePeer,peer=directoryUsers().find(user=>user.id===id),label=$('.message-contact-copy small',item);
      if(!peer||!label)return;
      const typing=isPeerTyping(id);label.classList.toggle('is-typing-preview',typing);label.textContent=`@${peer.username} · ${typing?'Typing…':label.dataset.lastMessage||''}`;
    });
  }
  function syncTypingIndicator(){
    const indicator=$('#messageTypingIndicator'),name=$('#typingPeerName');
    if(!indicator)return;
    const peer=activeMessagePeerId?directoryUsers().find(user=>user.id===activeMessagePeerId):null;
    const typing=!!peer&&!messagesView.hidden&&isPeerTyping(peer.id);
    indicator.hidden=!typing;
    if(typing&&name)name.textContent=peer.name||peer.username||'Player';
    if(!messagesView.hidden)syncTypingConversationPreviews();
    syncGlobalTypingIndicator();
  }
  function privateInboxKey(userId){return `${MESSAGES_KEY}:${userId}`;}
  function privateReadKey(userId){return `${MESSAGES_READ_KEY}:${userId}`;}
  const MESSAGE_IMPORT_KEY='kikabet-private-message-imported-v1';
  let privateInboxCache=[],privateMessagesLoadedFor=null,privateUnreadCount=0,privateMessageSyncAt=0,privateMessageSyncPromise=null,privateMessageServerTime=0,privateMessageReceivedAt=0;
  let serverBlockedPeers=new Set();
  function loadLocalInbox(userId){try{const rows=JSON.parse(localStorage.getItem(privateInboxKey(userId))||'[]');return Array.isArray(rows)?rows.filter(item=>item&&typeof item.id==='string'&&typeof item.from==='string'&&typeof item.to==='string'&&typeof item.text==='string'&&Number.isFinite(Number(item.at))).slice(-1000):[];}catch(e){return [];}}
  function loadInbox(userId){return currentUser?.id===userId&&privateMessagesLoadedFor===userId?privateInboxCache:loadLocalInbox(userId);}
  function saveInbox(userId,rows){try{localStorage.setItem(privateInboxKey(userId),JSON.stringify(rows.slice(-1000)));}catch(e){}}
  function loadMessageReadIds(userId=currentUser&&currentUser.id){try{const ids=JSON.parse(localStorage.getItem(privateReadKey(userId))||'[]');return new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string').slice(-2000):[]);}catch(e){return new Set();}}
  function saveMessageReadIds(userId,ids){try{localStorage.setItem(privateReadKey(userId),JSON.stringify([...ids].slice(-2000)));}catch(e){}}
  function unreadIncomingMessageCount(userId=currentUser&&currentUser.id){
    if(!userId)return 0;
    if(currentUser?.id===userId&&privateMessagesLoadedFor===userId)return privateUnreadCount;
    const read=loadMessageReadIds(userId);return loadInbox(userId).filter(message=>message.to===userId&&!message.readAt&&!read.has(message.id)).length;
  }
  function syncPrivateMessages({force=false}={}){
    const user=currentUser;
    if(!user?.id||!user.passwordSalt||!user.passwordHash||document.hidden||(!force&&messagesView.hidden&&friendDirectoryView.hidden))return Promise.resolve();
    if(privateMessageSyncPromise)return privateMessageSyncPromise;
    if(!force&&Date.now()-privateMessageSyncAt<3500)return Promise.resolve();
    privateMessageSyncAt=Date.now();
    const migrationKey=`${MESSAGE_IMPORT_KEY}:${user.id}`;
    let migrated=false;try{migrated=localStorage.getItem(migrationKey)==='1';}catch(e){}
    const legacyMessages=migrated?[]:loadLocalInbox(user.id).filter(message=>message.from===user.id).slice(-1000);
    let legacyBlocks=[];if(!migrated){try{const rows=JSON.parse(localStorage.getItem(`${BLOCKS_KEY}:${user.id}`)||'[]');if(Array.isArray(rows))legacyBlocks=rows.filter(id=>typeof id==='string').slice(0,500);}catch(e){}}
    const peerId=!messagesView.hidden&&activeMessagePeerId?activeMessagePeerId:null;
    privateMessageSyncPromise=apiPost('/api/account/messages',{userId:user.id,passwordSalt:user.passwordSalt,passwordHash:user.passwordHash,action:'list',peerId,legacyMessages,legacyBlocks}).then(data=>{
      if(currentUser?.id!==user.id)return;
      privateInboxCache=Array.isArray(data.messages)?data.messages:[];
      privateMessagesLoadedFor=user.id;
      privateUnreadCount=Math.max(0,Number(data.unreadCount)||0);privateMessageServerTime=Number(data.serverTime)||Date.now();privateMessageReceivedAt=Date.now();
      serverBlockedPeers=new Set(Array.isArray(data.blockedPeers)?data.blockedPeers.filter(id=>typeof id==='string'):[]);
      try{localStorage.setItem(`${BLOCKS_KEY}:${user.id}`,JSON.stringify([...serverBlockedPeers]));localStorage.setItem(migrationKey,'1');}catch(e){}
      liveTypingPeers.clear();(Array.isArray(data.typingPeers)?data.typingPeers:[]).forEach(item=>{if(typeof item?.userId==='string'&&Number.isFinite(Number(item.at)))liveTypingPeers.set(item.userId,Number(item.at));});
      updateMessageIndicators();
      if(!messagesView.hidden)renderMessages();
      if(!friendDirectoryView.hidden)renderFriendDirectory();
    }).catch(()=>{}).finally(()=>{privateMessageSyncPromise=null;});
    return privateMessageSyncPromise;
  }
  function updateMessageIndicators(){
    const count=unreadIncomingMessageCount(),unread=count>0;
    const desktop=$('#messagesUnread'),mobile=$('#messagesUnreadMobile'),desktopButton=$('.side-link[data-category="Messages"]'),mobileButton=$('.mobile-bottom-nav [data-category="Messages"]');
    if(desktop)desktop.hidden=!unread;if(mobile)mobile.hidden=!unread;
    if(desktopButton){desktopButton.setAttribute('aria-label',unread?`Messages, ${count} unread`:'Messages');desktopButton.title=unread?`${count} unread message${count===1?'':'s'}`:'Messages';}
    if(mobileButton)mobileButton.setAttribute('aria-label',unread?`Messages, ${count} unread`:'Messages');
  }
  function markConversationRead(peerId){
    if(!currentUser||!peerId)return;
    const ids=loadMessageReadIds(currentUser.id);let changed=false;
    loadInbox(currentUser.id).forEach(message=>{if(message.from===peerId&&message.to===currentUser.id&&!ids.has(message.id)){ids.add(message.id);changed=true;}});
    if(changed)saveMessageReadIds(currentUser.id,ids);
  }
  const BLOCKS_KEY='kikabet-blocked-users-v1';
  // Presence is server-backed, not localStorage: each open tab renews its own
  // lease, including when another browser tab is active. A closed tab expires.
  const PRESENCE_KEY='kikabet-user-presence-v1',PRESENCE_ONLINE_MS=10*60*1000;
  const presenceTabId=(globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`);
  let presencePlayers=[],presenceServerTime=0,presenceReceivedAt=0,presenceLastRequest=0,presenceLastPoll=0,presenceQueue=Promise.resolve();
  function directoryUsers(){
    const merged=new Map(loadUsers().map(user=>[user.id,user]));
    for(const user of presencePlayers){const old=merged.get(user.id)||{};merged.set(user.id,{...old,...user,preferences:{...(old.preferences||{}),showOnlineStatus:user.visible}});}
    return [...merged.values()];
  }
  function queuePresence({force=false,leave=false,visible}={}){
    const user=currentUser;if(!user?.id||!user.passwordSalt||!user.passwordHash)return;
    const now=Date.now(),heartbeat=force||leave||now-presenceLastRequest>=60000;
    if(!heartbeat&&(messagesView.hidden&&friendDirectoryView.hidden||now-presenceLastPoll<15000))return;
    if(heartbeat)presenceLastRequest=now;presenceLastPoll=now;
    const request={userId:user.id,passwordSalt:user.passwordSalt,passwordHash:user.passwordHash,tabId:presenceTabId};
    if(!heartbeat)request.readOnly=true;if(leave)request.leave=true;if(typeof visible==='boolean')request.visible=visible;
    presenceQueue=presenceQueue.catch(()=>{}).then(async()=>{
      const response=await fetch('/api/account/presence',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(request),keepalive:leave});
      if(!response.ok)throw new Error('Presence unavailable');
      const data=await response.json();if(leave||currentUser?.id!==user.id)return;
      presencePlayers=Array.isArray(data.players)?data.players:[];presenceServerTime=Number(data.serverTime)||Date.now();presenceReceivedAt=Date.now();
      syncOnlineStatusIndicators();if(!messagesView.hidden)renderMessages();if(!friendDirectoryView.hidden)renderFriendDirectory();
    }).catch(()=>{if(currentUser?.id===user.id){presenceLastRequest=0;syncOnlineStatusIndicators();}});
  }
  function recordCurrentUserPresence(){queuePresence();}
  function clearCurrentUserPresence(){queuePresence({force:true,leave:true});}
  function userPresence(user){
    if(!user)return 'hidden';
    const remote=presencePlayers.find(row=>row.id===user.id);
    if((user.id===currentUser?.id&&currentUser.preferences?.showOnlineStatus===false)||remote?.visible===false)return 'hidden';
    if(!presenceReceivedAt||Date.now()-presenceReceivedAt>2*60*1000)return 'unknown';
    if(!remote)return 'unknown';
    const now=presenceServerTime+(Date.now()-presenceReceivedAt);
    return Number(remote.lastSeen)>0&&now-Number(remote.lastSeen)<PRESENCE_ONLINE_MS?'online':'offline';
  }
  function presenceLabel(user){const state=userPresence(user);return state==='hidden'?'Status hidden':state==='online'?'Online':state==='unknown'?'Status unavailable':'Offline';}
  function presenceClass(user){return `is-${userPresence(user)==='unknown'?'offline':userPresence(user)}`;}
  function loadBlocked(userId){if(currentUser?.id===userId&&privateMessagesLoadedFor===userId)return [...serverBlockedPeers];try{const rows=JSON.parse(localStorage.getItem(`${BLOCKS_KEY}:${userId}`)||'[]');return Array.isArray(rows)?rows.filter(id=>typeof id==='string'):[];}catch(e){return [];}}
  function saveBlocked(userId,rows){try{const next=[...new Set(rows)];localStorage.setItem(`${BLOCKS_KEY}:${userId}`,JSON.stringify(next));if(currentUser?.id===userId)serverBlockedPeers=new Set(next);return true;}catch(e){return false;}}
  const hasBlocked=(ownerId,targetId)=>loadBlocked(ownerId).includes(targetId);
  function conversationWith(peerId){return loadInbox(currentUser.id).filter(m=>(m.from===currentUser.id&&m.to===peerId)||(m.from===peerId&&m.to===currentUser.id)).sort((a,b)=>Number(a.at)-Number(b.at));}
  function messagePermission(peerId){
    if(hasBlocked(currentUser.id,peerId))return {ok:false,reason:'You blocked this user. Unblock to send messages.'};
    if(hasBlocked(peerId,currentUser.id))return {ok:false,reason:'You can’t send messages to this user.'};
    const convo=conversationWith(peerId),opener=convo[0]?.from;
    if(!opener)return {ok:true,reason:''};
    const receivedReply=convo.some(message=>message.from!==opener);
    if(receivedReply)return {ok:true,reason:''};
    if(currentUser.id!==opener)return {ok:true,reason:''};
    const sent=convo.filter(message=>message.from===opener).length;
    if(sent>=INITIATOR_MESSAGE_LIMIT)return {ok:false,reason:`${INITIATOR_MESSAGE_LIMIT} of ${INITIATOR_MESSAGE_LIMIT} messages sent. Waiting for their reply.`};
    return {ok:true,reason:`${sent} of ${INITIATOR_MESSAGE_LIMIT} messages sent`};
  }
  async function toggleBlockPeer(peerId){
    const rows=loadBlocked(currentUser.id),blocked=rows.includes(peerId);
    if(!blocked&&!window.confirm('Block this user? Neither of you will be able to send messages until you unblock.'))return;
    const next=blocked?rows.filter(id=>id!==peerId):[...rows,peerId];
    if(!saveBlocked(currentUser.id,next)){showToast('Could not update block list.');return;}
    renderMessages();
    try{
      const result=await apiPost('/api/account/messages',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,action:'block',peerId,blocked:!blocked});
      serverBlockedPeers=new Set(Array.isArray(result.blockedPeers)?result.blockedPeers:[]);saveBlocked(currentUser.id,[...serverBlockedPeers]);
      showToast(blocked?'User unblocked.':'User blocked.');renderMessages();
    }catch(error){saveBlocked(currentUser.id,rows);showToast(error.message||'Could not update the block list.');renderMessages();}
  }
  function messagePeerId(message){return message.from===currentUser.id?message.to:message.from;}
  function publicAccountAvatar(user){
    try{const state=JSON.parse(localStorage.getItem(`${CHALLENGE_STORAGE_KEY}:${user.id}`)||'null'),avatar=state?.avatar;return typeof avatar==='string'&&/^assets\/(?:challenge-avatars|nft-apes)\/[a-z0-9-]+\.webp$/.test(avatar)?avatar:STARTER_AVATAR;}catch(e){return STARTER_AVATAR;}
  }
  function accountInitials(user){return (user?.name||user?.username||'U').trim().split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()||'').join('')||'U';}
  function userAvatarMarkup(user,extra=''){
    const state=userPresence(user);
    const status=state==='hidden'||state==='unknown'?'':`<i class="message-avatar-status ${state==='offline'?'is-offline':''}" aria-label="${state==='online'?'Online':'Offline'}" title="${state==='online'?'Online':'Offline'}"></i>`;
    return `<span class="message-avatar ${extra}"><img src="${esc(publicAccountAvatar(user))}" alt="" /><span>${esc(accountInitials(user))}</span>${status}</span>`;
  }
  function renderMessages(){
    if(!currentUser)return;
    const inbox=loadInbox(currentUser.id),peers=new Map();
    inbox.forEach(message=>{const peerId=messagePeerId(message),latest=peers.get(peerId);if(!latest||Number(message.at)>Number(latest.at))peers.set(peerId,message);});
    if(activeMessagePeerId&&(!directoryUsers().some(user=>user.id===activeMessagePeerId)||activeMessagePeerId===currentUser.id))activeMessagePeerId=null;
    const activeUser=activeMessagePeerId?directoryUsers().find(user=>user.id===activeMessagePeerId):null;
    if(activeUser)markConversationRead(activeUser.id);
    updateMessageIndicators();
    const readIds=loadMessageReadIds(currentUser.id);
    if(activeUser&&!peers.has(activeUser.id))peers.set(activeUser.id,{from:currentUser.id,to:activeUser.id,text:'Start a private conversation',at:0});
    const sorted=[...peers.entries()].sort((a,b)=>Number(b[1].at)-Number(a[1].at));
    $('#conversationCount').textContent=String(sorted.length);
    $('#messageConversationList').innerHTML=sorted.length?sorted.map(([id,last])=>{const user=directoryUsers().find(item=>item.id===id);if(!user)return '';const active=id===activeMessagePeerId,hasUnread=inbox.some(message=>message.from===id&&message.to===currentUser.id&&!message.readAt&&!readIds.has(message.id)),typing=isPeerTyping(id);return `<button class="message-contact ${active?'is-active':''}" type="button" data-message-peer="${esc(id)}" aria-current="${active?'true':'false'}"${hasUnread?' aria-label="Unread message from '+esc(user.name||user.username)+'"':''}>${userAvatarMarkup(user)}<span class="message-contact-copy"><b>${esc(user.name||user.username)}</b><small class="${typing?'is-typing-preview':''}" data-last-message="${esc(last.text.slice(0,42))}">@${esc(user.username)} · ${typing?'Typing…':esc(last.text.slice(0,42))}</small></span>${last.at?`<time>${new Date(last.at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}</time>`:''}${hasUnread?'<i class="message-unread-dot" aria-label="Unread message"></i>':''}</button>`;}).join(''):'<p class="message-empty">No conversations yet. Find a friend by username to say hello.</p>';
    if(!activeUser){$('#messageThreadPlaceholder').hidden=false;$('#messageThreadActive').hidden=true;$('#messageTypingIndicator').hidden=true;syncGlobalTypingIndicator();return;}
    $('#messageThreadPlaceholder').hidden=true;$('#messageThreadActive').hidden=false;
    $('#messageThreadHeader').innerHTML=`${userAvatarMarkup(activeUser)}<span class="message-peer-copy"><b>${esc(activeUser.name||activeUser.username)}</b><small>@${esc(activeUser.username)} · Level ${accountLevel(readChallengeStateFor(activeUser))}</small><small class="message-presence ${presenceClass(activeUser)}"><i></i>${presenceLabel(activeUser)}</small></span><button type="button" class="message-block-button" data-block-peer="${esc(activeUser.id)}">${hasBlocked(currentUser.id,activeUser.id)?'Unblock':'Block'}</button>`;
    const conversation=inbox.filter(message=>(message.from===currentUser.id&&message.to===activeUser.id)||(message.from===activeUser.id&&message.to===currentUser.id)).sort((a,b)=>Number(a.at)-Number(b.at));
    $('#messageHistory').innerHTML=conversation.length?conversation.map(message=>`<article class="direct-message ${message.from===currentUser.id?'is-outgoing':'is-incoming'}"><p>${esc(message.text)}</p><time datetime="${new Date(Number(message.at)).toISOString()}">${new Date(Number(message.at)).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</time></article>`).join(''):'<p class="message-thread-empty">This is the start of your private conversation with @${esc(activeUser.username)}.</p>';
    const composer=$('#messageComposerText'),send=$('#sendPrivateMessage'),perm=messagePermission(activeUser.id);composer.disabled=!perm.ok;send.disabled=!perm.ok;composer.placeholder=perm.ok?'Write a message…':'Messaging unavailable';const note=$('#messageRuleNote');if(note){note.textContent=perm.reason;note.hidden=!perm.reason;note.classList.toggle('is-locked',!perm.ok);}
    $('#messageHistory').scrollTop=$('#messageHistory').scrollHeight;
    syncTypingIndicator();
  }
  function openDirectMessage(peerId){
    const user=directoryUsers().find(item=>item.id===peerId);if(!user||user.id===currentUser?.id)return;
    if(activeMessagePeerId!==user.id)stopOwnTyping();
    activeMessagePeerId=user.id;renderMessages();syncPrivateMessages({force:true});$('#messageComposerText').focus({preventScroll:true});
  }
  function friendDisplayName(user){return String(user?.name||user?.username||'').trim();}
  function compareFriendNames(a,b){return friendDisplayName(a).localeCompare(friendDisplayName(b),undefined,{sensitivity:'base',numeric:true})||String(a.username||'').localeCompare(String(b.username||''),undefined,{sensitivity:'base'});}
  function renderFriendDirectory(){
    if(!currentUser)return;
    const users=directoryUsers(),me=users.find(user=>user.id===currentUser.id)||currentUser;
    const others=users.filter(user=>user.id!==currentUser.id).sort(compareFriendNames);
    const inbox=loadInbox(currentUser.id),readIds=loadMessageReadIds(currentUser.id);
    const query=normalizeIdentity($('#friendDirectorySearch').value);
    const matches=others.filter(user=>!query||normalizeIdentity(`${friendDisplayName(user)} ${user.username||''}`).includes(query));
    $('#friendDirectoryCurrent').innerHTML=`<div class="friend-directory-user is-you">${userAvatarMarkup(me)}<span class="friend-directory-user-copy"><b>${esc(friendDisplayName(me))}</b><small>@${esc(me.username||'')}</small><small class="message-presence ${presenceClass(me)}"><i></i>${presenceLabel(me)}</small></span><span class="friend-directory-row-tag">You</span></div>`;
    $('#friendDirectoryCount').textContent=`${matches.length} ${matches.length===1?'player':'players'}`;
    $('#friendDirectoryList').innerHTML=matches.map(user=>{
      const unread=inbox.some(message=>message.from===user.id&&message.to===currentUser.id&&!message.readAt&&!readIds.has(message.id));
      return `<button class="friend-directory-user" type="button" data-directory-user="${esc(user.id)}">${userAvatarMarkup(user)}<span class="friend-directory-user-copy"><b>${esc(friendDisplayName(user))}</b><small>@${esc(user.username||'')}</small><small class="message-presence ${presenceClass(user)}"><i></i>${presenceLabel(user)}</small></span>${unread?'<i class="friend-directory-unread" aria-label="Unread message"></i>':''}<span class="friend-directory-open">Message <b aria-hidden="true">→</b></span></button>`;
    }).join('');
    $('#friendDirectoryEmpty').hidden=matches.length>0;
  }
  async function sendPrivateMessage(event){
    event.preventDefault();const peer=directoryUsers().find(user=>user.id===activeMessagePeerId),input=$('#messageComposerText'),send=$('#sendPrivateMessage'),text=input.value.trim();
    if(!peer||!currentUser||!text)return;
    if(privateMessagesLoadedFor!==currentUser.id)await syncPrivateMessages({force:true});
    const perm=messagePermission(peer.id);if(!perm.ok){showToast(perm.reason);renderMessages();return;}
    stopOwnTyping(peer.id);send.disabled=true;
    try{
      const result=await apiPost('/api/account/messages',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,action:'send',peerId:peer.id,text:text.slice(0,1000)});
      if(currentUser?.id!==result.message?.from)return;
      privateInboxCache=[...privateInboxCache.filter(item=>item.id!==result.message.id),result.message].sort((a,b)=>Number(a.at)-Number(b.at));
      privateMessagesLoadedFor=currentUser.id;input.value='';renderMessages();syncPrivateMessages({force:true});
    }catch(error){showToast(error.message||'Message was not sent. Please try again.');renderMessages();}
    finally{const allowed=!!currentUser&&messagePermission(peer.id).ok;send.disabled=!allowed;input.disabled=!allowed;}
  }
  function syncOnlineStatusIndicators(){
    const state=currentUser?userPresence(currentUser):'unknown',visible=!!currentUser&&state!=='hidden';
    const headerDot=$('#headerOnlineDot'),profileDot=$('#profileOnlineDot'),status=$('#profilePresenceStatus');
    const online=visible&&state==='online';
    if(headerDot){headerDot.hidden=!visible||state==='unknown';headerDot.classList.toggle('is-offline',!online);headerDot.setAttribute('aria-label',online?'Online':'Offline');}
    if(profileDot){profileDot.hidden=!visible||state==='unknown';profileDot.classList.toggle('is-offline',!online);profileDot.setAttribute('aria-label',online?'Online':'Offline');}
    if(status){status.hidden=!currentUser;status.classList.toggle('is-offline',!online);status.classList.toggle('is-hidden',!visible);status.innerHTML=`<i></i>${visible?presenceLabel(currentUser):'Status hidden'}`;}
  }
  function saveOnlineStatusPreference(){
    if(!currentUser)return;
    const users=loadUsers(),index=users.findIndex(user=>user.id===currentUser.id),visible=$('#showOnlineStatus').checked;
    if(index<0)return;
    const previous=currentUser,next={...currentUser,preferences:{...(currentUser.preferences||{}),showOnlineStatus:visible}};
    users[index]=next;
    if(!saveUsers(users)){$('#showOnlineStatus').checked=previous.preferences?.showOnlineStatus!==false;showToast('Could not save this preference in the browser.');return;}
    currentUser=next;
    queuePresence({force:true,visible});
    syncOnlineStatusIndicators();
    if(!friendDirectoryView.hidden)renderFriendDirectory();
    if(!messagesView.hidden)renderMessages();
    showToast(`Online status ${visible?'visible':'hidden'} on this profile.`);
  }
  function saveRankAnimationsPreference(){
    if(!currentUser)return;
    const users=loadUsers(),index=users.findIndex(user=>user.id===currentUser.id),enabled=$('#rankUpAnimations').checked;
    if(index<0)return;
    const previous=currentUser,next={...currentUser,preferences:{...(currentUser.preferences||{}),rankUpAnimations:enabled}};
    users[index]=next;
    if(!saveUsers(users)){$('#rankUpAnimations').checked=previous.preferences?.rankUpAnimations!==false;showToast('Could not save this preference in the browser.');return;}
    currentUser=next;
    showToast(`Rank-up animations ${enabled?'enabled':'disabled'}.`);
    if(enabled)maybeShowProfileReward();
    else closeProfileReward();
  }
  function updateProfileFields(){
    if(!currentUser)return;
    $('#profileNameDisplay').textContent=currentUser.name||currentUser.username;
    $('#profileUsernameDisplay').textContent=`@${currentUser.username}`;
    $('#profileCountryDisplay').textContent=currentUser.country||'Country not set';
    $('#profileAvatarInitials').textContent=(currentUser.name||currentUser.username||'U').trim().split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()||'').join('')||'U';
    renderChallengeProfile();
    const onlineToggle=$('#showOnlineStatus');if(onlineToggle)onlineToggle.checked=currentUser.preferences?.showOnlineStatus!==false;
    const animationToggle=$('#rankUpAnimations');if(animationToggle)animationToggle.checked=currentUser.preferences?.rankUpAnimations!==false;
    syncOnlineStatusIndicators();
    $('#accountName').value=currentUser.name||'';$('#accountUsername').value=currentUser.username||'';$('#accountPhone').value=currentUser.phone||'';$('#accountCountry').value=currentUser.country||'';const walletDraft=withdrawalWalletState.pending||{network:withdrawalWalletState.approvedNetwork||'',address:withdrawalWalletState.approvedAddress||''};$('#accountUsdtNetwork').value=walletDraft.network||'';$('#accountUsdtAddress').value=walletDraft.address||'';
  }
  function updateAuthUI(){
    const signedIn=!!currentUser,avatar=$('#profileButton'),initials=$('#avatarInitials');
    $('#logoutButton').hidden=!signedIn;$('#balanceButton').hidden=!signedIn;$('.deposit-button').hidden=!signedIn;
    avatar.setAttribute('aria-label',signedIn?'Open your profile':'Sign in or create an account');
    avatar.classList.toggle('is-signed-in',signedIn);avatar.querySelector('svg').hidden=signedIn;initials.hidden=!signedIn;
    const rewardImage=$('#avatarRewardImage');if(rewardImage)rewardImage.hidden=!signedIn;
    if(signedIn){recordCurrentUserPresence();syncReceivedTransferCredits(currentUser.id);processPendingReferralRewards();if(!$('#gameOverlay').hidden)startGameStayTracking().then(()=>tickGameStayReward());initials.textContent=(currentUser.name||currentUser.username||'U').trim().split(/\s+/).slice(0,2).map(part=>part[0]?.toUpperCase()||'').join('')||'U';updateProfileFields();updateWalletUI();renderTransferHistory();}else updateNewsBell();updateMessageIndicators();updateRoomCards();
  }
  function openAuthModal(mode='signin'){
    if(currentUser)return;
    clearTimeout(authPromptTimeout);setAuthMode(mode);$('#authBackdrop').hidden=false;
    window.setTimeout(()=>$(mode==='signup'?'#signUpName':'#signInIdentifier').focus(),50);
  }
  function closeAuthModal(){
    if($('#signupSubmit').disabled)return;
    $('#authBackdrop').hidden=true;planNextAuthPrompt();
  }
  function setAuthMode(mode){
    const signup=mode==='signup';
    $('#signInForm').hidden=signup;$('#signUpForm').hidden=!signup;
    $('#authSignInTab').classList.toggle('active',!signup);$('#authSignInTab').setAttribute('aria-selected',String(!signup));
    $('#authSignUpTab').classList.toggle('active',signup);$('#authSignUpTab').setAttribute('aria-selected',String(signup));
    $('#authTitle').textContent=signup?'Make yourself at home.':'Your next game starts here.';
    $('#authDescription').textContent=signup?'Create an account to unlock the full experience.':'Sign in or create an account to explore the full experience.';
    $('#signInStatus').textContent='';$('#signUpStatus').textContent='';
    $('.auth-modal').scrollTop=0;
  }
  function scheduleAuthPrompt(){
    clearTimeout(authPromptTimeout);if(currentUser)return;
    authPromptTimeout=window.setTimeout(()=>{if(!currentUser&&$('#authBackdrop').hidden&&$('#otpBackdrop').hidden&&$('#otpSuccessBackdrop').hidden&&$('#resetBackdrop').hidden)openAuthModal('signin');},60000);
  }
  function planNextAuthPrompt(){if(!currentUser)scheduleAuthPrompt();}
  function routeForInteraction(target){
    if(target.closest('[data-vip-games]'))return '#vip-games';
    if(target.closest('.top-link[data-nav="Favorites"]'))return '#favorites';
    const demo=target.closest('[data-demo-game]');if(demo)return `#play/${demo.dataset.demoGame}`;
    const game=target.closest('[data-game],[data-catalog-game]');if(game)return `#game/${game.dataset.game||game.dataset.catalogGame}`;
    const category=target.closest('[data-category]')?.dataset.category;
    const routes={'All games':'#home','Games':'#games','Favorites':'#favorites','Refer & Earn':'#refer','VIP Club':'#vip','Rank System':'#ranks','Profile':'#profile','Messages':'#messages','News':'#news','About Us':'#about','Support':'#support','Search':'#games','Chat':'#games'};
    if(category&&routes[category])return routes[category];
    if(target.closest('[data-open-wallet],#balanceButton,[data-modal]'))return '#exchange';
    if(target.closest('[data-vip-room]'))return '#vip';
    if(target.closest('#showFindFriends,[data-open-friend-finder]'))return '#find-friends';
    if(target.closest('[data-open-daily]'))return '#daily';
    return '#home';
  }
  function guardGuestInteraction(event){
    if(currentUser||event.target.closest('#authBackdrop,#otpBackdrop,#otpSuccessBackdrop,#resetBackdrop,#logoutBackdrop,.brand,#supportForm'))return false;
    const control=event.target.closest('button,a,input,textarea,select,[role="button"]');if(!control)return false;
    if(control.dataset.category==='All games'||control.dataset.category==='Games'||control.dataset.category==='Search'||control.dataset.category==='Support'||control.dataset.category==='About Us'||control.matches('a[href="/about"],a[href="/support"],a[href="/sitemap"],a[href="/"]')||control.id==='mobileMenu'||control.id==='closeMenu'||control.dataset.homeViewAll||control.matches('[data-catalog-filter],[data-catalog-page]')||control.classList.contains('see-all')||control.id==='catalogSearch'||control.id==='clearCatalogSearch')return false;
    event.preventDefault();event.stopImmediatePropagation();pendingRoute=routeForInteraction(event.target);openAuthModal('signin');return true;
  }
  function resumePendingRoute(){
    const route=pendingRoute;pendingRoute=null;
    if(route&&route!=='#home'){history.pushState({view:'auth-resume'},'',route);routeFromHash();}
    else goHome();
  }
  async function signIn(event){
    event.preventDefault();const status=$('#signInStatus'),identity=normalizeIdentity($('#signInIdentifier').value),password=$('#signInPassword').value;
    status.textContent='Checking your account…';const localUsers=loadUsers(),localUser=localUsers.find(item=>normalizeIdentity(item.username)===identity||(item.email&&normalizeIdentity(item.email)===identity));let authenticated=null;
    try{authenticated=await apiPost('/api/account/login',{identifier:identity,password});}
    catch(error){status.textContent=error.message||'Unable to sign in. Please check your connection.';return;}
    try{
      let user=localUser;
      if(authenticated){
        const cached=localUsers.find(item=>item.id===authenticated.id)||localUser;
        user={...(authenticated.profile||{}),...(cached||{}),...authenticated};delete user.profile;
        user.passwordHash=await hashPassword(password,authenticated.passwordSalt);
        if(Number.isFinite(Number(authenticated.diamonds)))localStorage.setItem(walletKey(user.id),String(authenticated.diamonds));
        if(cached&&cached.id!==user.id)rebindLocalUser(user,cached.id);
        else if(!saveUsers([...loadUsers().filter(item=>item.id!==user.id),user]))throw new Error('Could not save this account in the browser.');
      }
      try{sessionStorage.removeItem(REFERRAL_PENDING_KEY);}catch(e){}
      currentUser=user;sessionStorage.setItem(AUTH_SESSION_KEY,user.id);refreshWalletForUser();
      try{await syncServerAccount(user,password);await window.kikaHydrateAccountState?.(user.id,user.passwordSalt,user.passwordHash);await refreshWithdrawalWalletStatus(false);await refreshServerRecords();}catch(error){if([401,403,409,429].includes(error.status)){currentUser=null;sessionStorage.removeItem(AUTH_SESSION_KEY);status.textContent=error.message;updateAuthUI();return;}}
      referralServerCode='';referralPage=1;renderReferralDashboard();refreshWalletForUser();reloadRoomFeatureState();updateAuthUI();try{renderDemoHistory();}catch(e){}$('#authBackdrop').hidden=true;showToast(`Welcome back, ${user.name||user.username}`);resumePendingRoute();planNextAuthPrompt();
    }catch(error){status.textContent=error.message||'Sign-in could not be completed in this browser.';}
  }
  let resetToken='', resetCode='', resetDeadline=0;
  function resetStep(step){
    for(const name of ['Email','Code','Password'])$('#reset'+name+'Form').hidden=name!==step;
    $('#resetStatus').textContent='';
    const titles={Email:['Reset your password','Enter your account email and we’ll send a unique reset code.'],Code:['Check your email','If an account exists for that email, a reset code has been sent. It expires in 5 minutes.'],Password:['Choose a new password','Your code is verified. Enter and confirm your new password.']};
    $('#resetTitle').textContent=titles[step][0];$('#resetDescription').textContent=titles[step][1];
    $('#reset'+step).focus();
  }
  $('#forgotPassword').addEventListener('click',()=>{resetToken='';resetCode='';$('#resetEmailForm').reset();$('#resetCodeForm').reset();$('#resetPasswordForm').reset();const identifier=$('#signInIdentifier').value.trim();if(identifier.includes('@'))$('#resetEmail').value=identifier;$('#authBackdrop').hidden=true;$('#resetBackdrop').hidden=false;resetStep('Email');});
  $('#resetClose').addEventListener('click',()=>{resetToken='';resetCode='';$('#resetPasswordForm').reset();$('#resetBackdrop').hidden=true;openAuthModal('signin');});
  $('#resetResend').addEventListener('click',()=>resetStep('Email'));
  $('#resetEmailForm').addEventListener('submit',async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('[type=submit]');button.disabled=true;$('#resetStatus').textContent='Sending code…';
    try{const started=Date.now(),r=await apiPost('/api/account/password/reset/start',{email:$('#resetEmail').value.trim()});resetToken=r.token;resetDeadline=started+r.expiresIn*1000;$('#resetCode').value='';resetStep('Code');}
    catch(e){$('#resetStatus').textContent=e.message||'Unable to send code.';}finally{button.disabled=false;}
  });
  $('#resetCodeForm').addEventListener('submit',async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('[type=submit]'),code=$('#resetCode').value.trim().toUpperCase();
    if(Date.now()>=resetDeadline){$('#resetStatus').textContent='Code expired. Request another code.';return;}
    button.disabled=true;$('#resetStatus').textContent='Checking code…';try{await apiPost('/api/account/password/reset/verify',{token:resetToken,code});resetCode=code;resetStep('Password');}catch(e){$('#resetStatus').textContent=e.message||'Unable to verify code.';}finally{button.disabled=false;}
  });
  $('#resetPasswordForm').addEventListener('submit',async event=>{
    event.preventDefault();const password=$('#resetPassword').value;if(password!==$('#resetConfirm').value){$('#resetStatus').textContent='Passwords do not match.';return;}
    const button=event.currentTarget.querySelector('[type=submit]');button.disabled=true;$('#resetStatus').textContent='Saving password…';
    try{await apiPost('/api/account/password/reset/finish',{token:resetToken,code:resetCode,password});resetToken='';resetCode='';$('#resetPasswordForm').reset();$('#resetBackdrop').hidden=true;openAuthModal('signin');$('#signInIdentifier').value=$('#resetEmail').value;$('#signInPassword').value='';$('#signInStatus').textContent='Password updated. Sign in with your new password.';$('#signInPassword').focus();}
    catch(e){$('#resetStatus').textContent=e.message||'Unable to save password.';}finally{button.disabled=false;}
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('#resetBackdrop').hidden){event.preventDefault();$('#resetClose').click();}});
  let signupToken='', signupPayload=null, signupDeadline=0, signupTimer=null, verifiedCredentials=null, otpBusy=false;
  const otpInputs=Array.from(document.querySelectorAll('.otp-digits input'));
  function clearOtpDigits(){otpInputs.forEach(input=>{input.value='';input.classList.remove('filled');});}
  function resetSignupVerification(){
    signupToken='';signupPayload=null;signupDeadline=0;clearInterval(signupTimer);signupTimer=null;clearOtpDigits();
  }
  function updateOtpTimer(){
    const remaining=Math.max(0,Math.ceil((signupDeadline-Date.now())/1000));
    const formatted=`${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`;
    $('#otpTimer').innerHTML=remaining?`Code expires in <strong>${formatted}</strong>`:'<strong>Code expired.</strong> Request a new one below.';
    $('#otpResend').disabled=remaining>0||otpBusy;
    $('#otpVerify').disabled=remaining===0||otpBusy;
    if(!remaining){clearInterval(signupTimer);signupTimer=null;}
  }
  function startOtpTimer(requestStarted,expiresIn){
    clearInterval(signupTimer);signupDeadline=requestStarted+(Number(expiresIn)||300)*1000;updateOtpTimer();
    if(signupDeadline>Date.now())signupTimer=setInterval(updateOtpTimer,1000);
  }
  function backToSignup(){
    if(otpBusy)return;resetSignupVerification();$('#otpBackdrop').hidden=true;$('#authBackdrop').hidden=false;
    $('#signUpStatus').textContent='';$('#signUpEmail').focus();
  }
  function setOtpBusy(busy){otpBusy=busy;$('#otpBack').disabled=busy;$('#otpEdit').disabled=busy;updateOtpTimer();}
  document.addEventListener('keydown',event=>{
    const backdrop=!$('#otpBackdrop').hidden?$('#otpBackdrop'):!$('#otpSuccessBackdrop').hidden?$('#otpSuccessBackdrop'):null;
    if(!backdrop)return;
    if(event.key==='Escape'){event.preventDefault();if(backdrop.id==='otpBackdrop')backToSignup();else if(!$('#otpSuccessClose').disabled)$('#otpSuccessClose').click();return;}
    if(event.key!=='Tab')return;
    const controls=Array.from(backdrop.querySelectorAll('button:not([disabled]),input:not([disabled])')).filter(el=>el.getClientRects().length);
    if(!controls.length)return;const first=controls[0],last=controls[controls.length-1];
    if(event.shiftKey&&(document.activeElement===first||!backdrop.contains(document.activeElement))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(document.activeElement===last||!backdrop.contains(document.activeElement))){event.preventDefault();first.focus();}
  });
  $('#otpBack').addEventListener('click',backToSignup);
  $('#otpEdit').addEventListener('click',backToSignup);
  otpInputs.forEach((input,index)=>{
    input.addEventListener('input',()=>{
      const digits=input.value.replace(/\D/g,'');input.value=digits.slice(-1);input.classList.toggle('filled',!!input.value);
      $('#otpStatus').textContent='';if(input.value&&index<otpInputs.length-1)otpInputs[index+1].focus();
    });
    input.addEventListener('keydown',event=>{
      if(event.key==='Backspace'&&!input.value&&index>0){event.preventDefault();otpInputs[index-1].value='';otpInputs[index-1].classList.remove('filled');otpInputs[index-1].focus();}
      if(event.key==='ArrowLeft'&&index>0){event.preventDefault();otpInputs[index-1].focus();}
      if(event.key==='ArrowRight'&&index<otpInputs.length-1){event.preventDefault();otpInputs[index+1].focus();}
    });
    input.addEventListener('paste',event=>{
      const digits=(event.clipboardData?.getData('text')||'').replace(/\D/g,'').slice(0,otpInputs.length-index);
      if(!digits)return;event.preventDefault();digits.split('').forEach((digit,offset)=>{otpInputs[index+offset].value=digit;otpInputs[index+offset].classList.add('filled');});
      otpInputs[Math.min(index+digits.length,otpInputs.length-1)].focus();$('#otpStatus').textContent='';
    });
    input.addEventListener('focus',()=>input.select());
  });
  async function signUp(event){
    event.preventDefault();const status=$('#signUpStatus');
    const name=$('#signUpName').value.trim(),username=$('#signUpUsername').value.trim(),email=normalizeIdentity($('#signUpEmail').value),country=$('#signUpCountry').value,password=$('#signUpPassword').value,confirm=$('#signUpConfirm').value;
    if(!/^[a-z0-9]{3,20}$/.test(username)){status.textContent='Use 3–20 lowercase letters and numbers only.';return;}
    if(password.length<8){status.textContent='Use a password with at least 8 characters.';return;}
    if(password!==confirm){status.textContent='The passwords do not match yet.';return;}
    const submit=$('#signupSubmit');if(submit.disabled)return;submit.disabled=true;$('#authClose').disabled=true;$('#authSignInTab').disabled=true;$('#authSignUpTab').disabled=true;status.textContent='Sending verification code…';
    try{
      ensureAllReferralCodes();let users=loadUsers();const normalized=normalizeIdentity(username);
      const localMatches=users.filter(user=>normalizeIdentity(user.username)===normalized||(email&&user.email&&normalizeIdentity(user.email)===email));
      for(const oldUser of localMatches){try{const result=await apiPost('/api/account/deleted-status',{id:oldUser.id});if(result.deleted)removeDeletedLocalAccount(oldUser.id);}catch(ignore){}}users=loadUsers();
      if(users.some(user=>normalizeIdentity(user.username)===normalized))throw new Error('That username is already registered in this browser. Sign in with the existing account.');
      if(users.some(user=>user.email&&normalizeIdentity(user.email)===email))throw new Error('That email is already registered in this browser. Sign in with the existing account.');
      let referralCode='';try{referralCode=sessionStorage.getItem(REFERRAL_PENDING_KEY)||'';}catch(e){}
      const profile={country,phone:''};
      const payload={name,username,email,country,password,profile,referralCode},requestStarted=Date.now();
      const started=await apiPost('/api/account/register/start',payload);
      signupPayload=payload;signupToken=started.token;clearOtpDigits();$('#otpEmail').textContent=email;$('#otpStatus').textContent='';
      $('#authBackdrop').hidden=true;$('#otpBackdrop').hidden=false;startOtpTimer(requestStarted,started.expiresIn);otpInputs[0].focus();
    }catch(error){status.textContent=error.message||'Could not send the verification code.';}finally{submit.disabled=false;$('#authClose').disabled=false;$('#authSignInTab').disabled=false;$('#authSignUpTab').disabled=false;}
  }
  $('#otpResend').addEventListener('click',async()=>{
    if(otpBusy||!signupPayload||Date.now()<signupDeadline)return;
    setOtpBusy(true);$('#otpStatus').textContent='Sending a new code…';const requestStarted=Date.now();
    try{const started=await apiPost('/api/account/register/start',signupPayload);signupToken=started.token;clearOtpDigits();startOtpTimer(requestStarted,started.expiresIn);$('#otpStatus').textContent='A new code has been sent to your email.';otpInputs[0].focus();}
    catch(error){$('#otpStatus').textContent=error.message||'Could not resend the code. Please try again.';}finally{setOtpBusy(false);}
  });
  $('#otpForm').addEventListener('submit',async event=>{
    event.preventDefault();if(otpBusy||!signupToken)return;updateOtpTimer();if(Date.now()>=signupDeadline)return;
    const code=otpInputs.map(input=>input.value).join('');if(!/^\d{6}$/.test(code)){$('#otpStatus').textContent='Please enter all 6 digits.';otpInputs.find(input=>!input.value)?.focus();return;}
    setOtpBusy(true);$('#otpStatus').textContent='Verifying your code…';
    try{
      await apiPost('/api/account/register',{token:signupToken,code});
      verifiedCredentials={identifier:signupPayload.email,password:signupPayload.password};resetSignupVerification();
      $('#signUpPassword').value='';$('#signUpConfirm').value='';$('#otpBackdrop').hidden=true;$('#otpSuccessBackdrop').hidden=false;$('#otpSuccessStatus').textContent='';$('#otpContinue').focus();
    }catch(error){$('#otpStatus').textContent=error.message||'Verification failed. Please try again.';}
    finally{setOtpBusy(false);}
  });
  $('#otpContinue').addEventListener('click',async()=>{
    if(!verifiedCredentials||$('#otpContinue').disabled)return;const button=$('#otpContinue');button.disabled=true;$('#otpSuccessClose').disabled=true;$('#otpSuccessStatus').textContent='Signing you in…';
    try{
      $('#signInIdentifier').value=verifiedCredentials.identifier;$('#signInPassword').value=verifiedCredentials.password;
      await signIn({preventDefault(){}});
      if(currentUser){verifiedCredentials=null;$('#signInPassword').value='';$('#otpSuccessBackdrop').hidden=true;$('#signUpForm').reset();}
      else $('#otpSuccessStatus').textContent=$('#signInStatus').textContent||'Could not sign in. Please try again.';
    }catch(error){$('#otpSuccessStatus').textContent=error.message||'Could not sign in. Please try again.';}
    finally{button.disabled=false;$('#otpSuccessClose').disabled=false;}
  });
  $('#otpSuccessClose').addEventListener('click',()=>{verifiedCredentials=null;$('#signInPassword').value='';$('#signUpForm').reset();$('#otpSuccessBackdrop').hidden=true;openAuthModal('signin');});
  function loadTransfers(userId){
    try{const list=JSON.parse(localStorage.getItem(`${TRANSFERS_KEY}:${userId}`)||'[]');return Array.isArray(list)?list.filter(item=>item&&(item.type==='sent'||item.type==='received')&&Number.isFinite(Number(item.amount))).sort((a,b)=>Number(b.at||0)-Number(a.at||0)):[];}catch(e){return [];}
  }
  function receivedTransferCreditTotal(userId){
    if(!userId)return 0;
    return loadTransfers(userId).reduce((sum,item)=>item.type==='received'?sum+Math.max(0,Number(item.amount)||0):sum,0);
  }
  function syncReceivedTransferCredits(userId){
    if(!userId)return;
    const player=loadUsers().find(user=>user.id===userId);
    if(!player)return;
    const state=loadChallengeState(userId),total=receivedTransferCreditTotal(userId),processed=Math.max(0,Number(state.transferCreditsTotal)||0);
    const delta=Math.max(0,Math.round((total-processed)*100)/100);
    if(delta<=0&&total<=processed)return;
    state.transferCreditsTotal=Math.max(processed,total);
    if(delta>0)applyChallengeEarning(state,delta,'Received diamond transfers',Date.now(),player,userId);
    saveChallengeState(state,userId);
  }
  function addTransferRecord(userId,record){
    try{localStorage.setItem(`${TRANSFERS_KEY}:${userId}`,JSON.stringify([record,...loadTransfers(userId)].sort((a,b)=>Number(b.at||0)-Number(a.at||0))));}catch(e){}
  }
  function transferRowMarkup(item){
    const peer=esc(item.peer||'Unknown player'),time=Number.isFinite(Number(item.at))?new Date(Number(item.at)).toLocaleString():'Date unavailable';
    return `<div class="transfer-row ${item.type}"><span><b>${item.type==='sent'?'Sent to':'Received from'} @${peer}</b><small>${esc(time)}</small></span><strong>${item.type==='sent'?'−':'+'}${formatCoins(item.amount)} <small>diamonds</small></strong></div>`;
  }
  function diamondPackRecordsKey(userId=currentUser&&currentUser.id){return `${DIAMOND_PACK_RECORDS_KEY}:${userId||'guest'}`;}
  function loadDiamondPackRecords(userId=currentUser&&currentUser.id){
    if(!userId)return [];
    try{
      const rows=JSON.parse(localStorage.getItem(diamondPackRecordsKey(userId))||'[]');
      return Array.isArray(rows)?rows.filter(item=>item&&(DIAMOND_PACKS[item.packId]||item.packName)&&typeof (item.recordId||item.id)==='string'&&Number.isFinite(Number(item.at))).slice(-1000):[];
    }catch(e){return [];}
  }
  function saveDiamondPackRecords(records,userId=currentUser&&currentUser.id){
    if(!userId)return false;
    try{localStorage.setItem(diamondPackRecordsKey(userId),JSON.stringify(records.slice(-1000)));return true;}catch(e){return false;}
  }
  function diamondPackUseCount(packId,userId=currentUser&&currentUser.id){return loadDiamondPackRecords(userId).filter(item=>item.packId===packId&&item.status!=='rejected').length;}
  function renderDiamondPackUsage(){
    $$('[data-diamond-pack]').forEach(button=>{
      const packId=button.dataset.diamondPack,count=diamondPackUseCount(packId),limitReached=count>=DIAMOND_PACK_LIMIT;
      button.disabled=limitReached;
      button.setAttribute('aria-disabled',String(limitReached));
      button.innerHTML=limitReached?'Limit reached <span aria-hidden="true">✓</span>':'Choose pack <span aria-hidden="true">→</span>';
      const counter=$(`[data-pack-uses="${packId}"]`);if(counter)counter.textContent=`${count} of ${DIAMOND_PACK_LIMIT} submissions used`;
    });
  }
  function allDiamondActivity(userId=currentUser&&currentUser.id){
    if(!userId)return [];
    return [
      ...loadTransfers(userId).map(item=>({...item,recordKind:'transfer'})),
      ...loadDiamondPackRecords(userId).map(item=>({...item,recordKind:'purchase'})),
      ...loadWithdrawalRequests().map(item=>({...item,recordKind:'withdrawal'}))
    ].sort((a,b)=>Number(b.at||0)-Number(a.at||0));
  }
  function transactionReceiptQr(item,kind){
    const status=String(item.status||'').toLowerCase();if(!['approved','paid'].includes(status))return '';
    const username=String(item.username||currentUser?.username||'user').replace(/[^\x20-\x7E|]/g,'').replace(/[|]/g,'').slice(0,18),id=String(item.recordId||item.id||'REQUEST').replace(/[|]/g,'').slice(0,30);
    const amount=kind==='purchase'?Number(item.price||0):Number(item.usd||Number(item.diamonds||0)*USD_PER_COIN);
    const payload=`KIKA|${kind==='purchase'?'PACK':'WITHDRAWAL'}|${id}|@${username}|${Number(item.diamonds)||0}|${formatUSD(amount)}|${status}`;
    try{
      const svg=window.KikaQR?.svg(payload);if(!svg)return '';
      return `<aside class="transaction-receipt-qr" aria-label="Scannable ${kind==='purchase'?'diamond pack':'withdrawal'} receipt"><span>${svg}</span><small>Scan receipt</small></aside>`;
    }catch(error){return '';}
  }
  function purchaseRecordRowMarkup(item){
    const pack=DIAMOND_PACKS[item.packId]||{name:item.packName||'Diamond pack',diamonds:Number(item.diamonds)||0,price:Number(item.price)||0},date=Number.isFinite(Number(item.at))?new Date(Number(item.at)).toLocaleString():'Date unavailable',status=String(item.status||'pending');
    return `<article class="pack-record-row"><div class="pack-record-top"><span><b>${esc(item.recordId||item.id)}</b><small>${esc(date)} · ${esc(status)}</small></span><div class="pack-record-side"><strong>${formatCoins(item.diamonds||pack.diamonds)} <small>diamonds</small><em>$${formatUSD(item.price||pack.price)} USD</em></strong>${transactionReceiptQr(item,'purchase')}</div></div><p class="pack-record-package">${esc(item.packName||pack.name)} · ${formatCoins(item.diamonds||pack.diamonds)} diamonds · $${formatUSD(item.price||pack.price)} USD</p><details><summary>View submitted transaction details</summary><dl class="pack-record-details"><div><dt>Real account holder</dt><dd>${esc(item.holderName||'')}</dd></div><div><dt>Payment account email</dt><dd>${esc(item.payerEmail||'')}</dd></div><div><dt>Transaction ID / number</dt><dd>${esc(item.transactionId||'')}</dd></div><div><dt>Paid to Skrill account</dt><dd>${esc(item.skrillAccount||'Not configured')}</dd></div><div><dt>Payment details</dt><dd>${esc(item.paymentDetails||'')}</dd></div><div><dt>Status</dt><dd>${esc(status)}${item.adminNote?` · ${esc(item.adminNote)}`:''}</dd></div></dl></details><p class="pack-record-status">${status==='approved'?'Verified by admin; diamonds have been added to your balance.':status==='rejected'?`Rejected by admin${item.adminNote?`: ${esc(item.adminNote)}`:''}. No diamonds were credited.`:'Pending admin review. Diamond packs are credited only after verification.'}</p></article>`;
  }
  function withdrawalRecordRowMarkup(item){const status=String(item.status||'pending'),due=item.paymentDueAt?`Expected by ${new Date(Number(item.paymentDueAt)).toLocaleDateString()}.`:'Allow up to 7 business days after approval.';return `<article class="pack-record-row"><div class="pack-record-top"><span><b>${esc(item.id||item.recordId||'Withdrawal')}</b><small>${esc(new Date(Number(item.at)||Date.now()).toLocaleString())} · ${esc(status)}</small></span><div class="pack-record-side"><strong>${formatCoins(item.diamonds)} <small>diamonds</small><em>$${formatUSD(item.usd||item.diamonds*USD_PER_COIN)} USD</em></strong>${transactionReceiptQr(item,'withdrawal')}</div></div><p class="pack-record-status">${esc(item.network||'USDT')} · ${esc(item.address||'')} · ${status==='rejected'?'Rejected; diamonds refunded automatically.':status==='paid'?'Payment marked submitted manually by admin.':status==='approved'?`Approved. ${due}`:'Pending admin review. Payment is due within 7 business days after approval.'}</p></article>`;}
  function renderActivityRowMarkup(item){return item.recordKind==='purchase'?purchaseRecordRowMarkup(item):item.recordKind==='withdrawal'?withdrawalRecordRowMarkup(item):transferRowMarkup(item);}
  function renderTransferHistory(){
    const host=$('#transferList');if(!host)return;
    const all=currentUser?allDiamondActivity(currentUser.id):[],list=all.slice(0,2);
    host.innerHTML=list.length?list.map(renderActivityRowMarkup).join(''):'<p class="transfer-empty">Your diamond activity will appear here.</p>';
    const button=$('#viewAllTransactions');if(button)button.innerHTML=`View payment history <span>${all.length}</span><b aria-hidden="true">→</b>`;
  }
  function renderTransactionHistory(){
    const host=$('#transactionHistoryList');if(!host)return;
    const all=currentUser?allDiamondActivity(currentUser.id):[],pages=Math.max(1,Math.ceil(all.length/TRANSFER_PAGE_SIZE));
    transactionPage=Math.min(Math.max(1,transactionPage),pages);
    $('#transactionHistoryCount').textContent=`${all.length} ${all.length===1?'record':'records'}`;
    const start=(transactionPage-1)*TRANSFER_PAGE_SIZE,records=all.slice(start,start+TRANSFER_PAGE_SIZE);
    host.innerHTML=records.length?records.map(renderActivityRowMarkup).join(''):'<p class="transfer-empty transaction-empty">No diamond records yet. Your pack submissions and transfers will appear here.</p>';
    const pager=$('#transactionPagination');
    if(pages===1){pager.hidden=true;pager.innerHTML='';return;}
    pager.hidden=false;
    const first=Math.max(1,Math.min(transactionPage-2,pages-4)),last=Math.min(pages,first+4);
    let controls=`<button type="button" class="transaction-page-button transaction-page-direction" data-transfer-page="${transactionPage-1}"${transactionPage===1?' disabled':''}>← Previous</button>`;
    for(let page=first;page<=last;page++)controls+=`<button type="button" class="transaction-page-button${page===transactionPage?' is-current':''}" data-transfer-page="${page}"${page===transactionPage?' aria-current="page"':''}>${page}</button>`;
    controls+=`<span class="transaction-page-status">Page ${transactionPage} of ${pages}</span><button type="button" class="transaction-page-button transaction-page-direction" data-transfer-page="${transactionPage+1}"${transactionPage===pages?' disabled':''}>Next →</button>`;
    pager.innerHTML=controls;
  }
  function openDiamondPackCheckout(packId){
    if(!currentUser){showToast('Sign in before submitting a diamond pack request.');openAuthModal('signin');return;}
    const pack=DIAMOND_PACKS[packId];if(!pack)return;
    if(diamondPackUseCount(packId)>=DIAMOND_PACK_LIMIT){renderDiamondPackUsage();showToast('This pack has reached its 10-submission limit.');return;}
    selectedDiamondPackId=packId;
    $('#diamondPackForm').reset();
    $('#diamondPackHolderName').value=currentUser.name||'';
    $('#diamondPackPayerEmail').value=currentUser.email||'';
    $('#diamondPackSummary').textContent=`${pack.name} · ${formatCoins(pack.diamonds)} diamonds · $${pack.price} USD`;
    $('#adminSkrillAccount').textContent=ADMIN_SKRILL_ACCOUNT||'Not configured. Do not send a payment.';
    $('#diamondPackFormStatus').textContent='';
    $('#diamondPackBackdrop').hidden=false;
    window.setTimeout(()=>$('#diamondPackHolderName').focus(),30);
  }
  function closeDiamondPackCheckout(){
    const backdrop=$('#diamondPackBackdrop');if(backdrop)backdrop.hidden=true;
    selectedDiamondPackId=null;
  }
  async function submitDiamondPackRecord(event){
    event.preventDefault();
    if(!currentUser){closeDiamondPackCheckout();openAuthModal('signin');return;}
    const pack=DIAMOND_PACKS[selectedDiamondPackId];if(!pack)return;
    const existing=loadDiamondPackRecords(currentUser.id);
    if(diamondPackUseCount(pack.id)>=DIAMOND_PACK_LIMIT){$('#diamondPackFormStatus').textContent='This pack has already reached the 10-submission limit.';renderDiamondPackUsage();return;}
    if(!$('#diamondPackInfoConfirm').checked){$('#diamondPackFormStatus').textContent='Confirm that the payment information is accurate before submitting.';return;}
    const record={recordId:`KIKA-${Date.now().toString(36).toUpperCase()}-${randomHex(4).toUpperCase()}`,packId:pack.id,packName:pack.name,diamonds:pack.diamonds,price:pack.price,holderName:$('#diamondPackHolderName').value.trim(),payerEmail:$('#diamondPackPayerEmail').value.trim(),transactionId:$('#diamondPackTransactionId').value.trim(),paymentDetails:$('#diamondPackPaymentDetails').value.trim(),skrillAccount:ADMIN_SKRILL_ACCOUNT||'Not configured',confirmedAccuracy:true,status:'pending',at:Date.now()};
    if(!record.holderName||!record.payerEmail||!record.transactionId||!record.paymentDetails){$('#diamondPackFormStatus').textContent='Complete all payment fields before submitting.';return;}
    const submit=$('#diamondPackForm button[type="submit"]');if(submit)submit.disabled=true;$('#diamondPackFormStatus').textContent='Syncing your account and sending the request to the localhost admin queue…';
    try{
      await syncServerAccount(currentUser);
      const result=await apiPost('/api/account/purchases',{userId:currentUser.id,packId:pack.id,packName:pack.name,diamonds:pack.diamonds,price:pack.price,holderName:record.holderName,payerEmail:record.payerEmail,transactionId:record.transactionId,paymentDetails:record.paymentDetails,skrillAccount:record.skrillAccount});
      record.id=result.request.id;record.recordId=result.request.id;record.at=result.request.at;
    }catch(error){if(submit)submit.disabled=false;const message=error.status===409?'This username is already linked to a different local account. Sign out, then sign in with the original account password to reconnect it. No request was sent.':error.message;$('#diamondPackFormStatus').textContent=`Could not submit to the local admin queue: ${message}`;return;}
    if(!saveDiamondPackRecords([record,...existing],currentUser.id)){if(submit)submit.disabled=false;$('#diamondPackFormStatus').textContent='Request was sent, but local history could not be updated.';return;}
    closeDiamondPackCheckout();renderDiamondPackUsage();renderTransferHistory();showToast('Payment request submitted for admin review.');openTransferHistory();refreshServerRecords();
  }
  function transferStatus(message,isError){const el=$('#sellDiamondsStatus');if(!el)return;el.textContent=message;el.classList.toggle('is-error',!!isError);}
  let pendingTransfer=null;
  function markSellUsername(invalid){const input=$('#sellUsername');if(input)input.classList.toggle('is-invalid',!!invalid);}
  function transferCredentials(user=currentUser){
    return user?{userId:user.id,passwordSalt:user.passwordSalt,passwordHash:user.passwordHash}:null;
  }
  async function refreshServerTransfers(user=currentUser){
    if(!user?.id||!user.passwordSalt||!user.passwordHash)return;
    const key=walletKey(user.id),walletBefore=parseWallet(localStorage.getItem(key));
    try{
      const result=await apiPost('/api/account/transfers',{...transferCredentials(user),action:'history'});
      if(currentUser?.id!==user.id)return;
      const localNow=parseWallet(localStorage.getItem(key)),serverBalance=parseWallet(result.balance);
      if(serverBalance!==null&&(localNow===walletBefore||localNow===null))setLocalWalletBalance(user.id,serverBalance);
      const rows=Array.isArray(result.transfers)?result.transfers.filter(item=>item&&(item.type==='sent'||item.type==='received')&&Number.isFinite(Number(item.amount))):[];
      localStorage.setItem(`${TRANSFERS_KEY}:${user.id}`,JSON.stringify(rows));
      syncReceivedTransferCredits(user.id);
      renderTransferHistory();renderTransactionHistory();
    }catch(error){/* Keep the last known history when the transfer API is temporarily unavailable. */}
  }
  function closeTransferConfirm(){const modal=$('#transferConfirmBackdrop');if(modal)modal.hidden=true;pendingTransfer=null;}
  async function transferDiamonds(event){
    event.preventDefault();markSellUsername(false);
    if(!currentUser){transferStatus('Please sign in to sell diamonds.',true);return;}
    if(demoRoundBusy){transferStatus('Wait for your current round to finish, then try again.',true);return;}
    const rawName=$('#sellUsername').value.trim(),amount=Number($('#sellAmount').value),submit=$('#sellDiamondsForm [type="submit"]');
    if(!normalizeIdentity(rawName).replace(/^@/,'')){transferStatus('Enter the username of the player you are selling to.',true);markSellUsername(true);return;}
    if(!Number.isInteger(amount)||amount<1){transferStatus('Enter a whole number of diamonds, at least 1.',true);return;}
    const user=currentUser;
    if(submit)submit.disabled=true;
    transferStatus('Checking the player account and server wallet…',false);
    try{
      const result=await apiPost('/api/account/transfers',{...transferCredentials(user),action:'lookup',username:rawName,amount});
      if(currentUser?.id!==user.id)return;
      const recipient=result.recipient,senderBalance=Number(result.senderBalance);
      if(!recipient?.id||!Number.isFinite(senderBalance))throw new Error('The server returned incomplete player details. No diamonds were transferred.');
      pendingTransfer={recipientId:recipient.id,username:recipient.username,name:recipient.name||recipient.username,amount,transferId:`DT-${Date.now().toString(36)}-${randomHex(16)}`};
      $('#transferConfirmUser').textContent=`@${recipient.username}`;
      $('#transferConfirmName').textContent=recipient.name&&recipient.name!==recipient.username?recipient.name:'Player';
      $('#transferConfirmAmount').textContent=`${formatCoins(amount)} diamonds`;
      $('#transferConfirmAfter').textContent=`${formatCoins(senderBalance-amount)} diamonds`;
      transferStatus('',false);
      const modal=$('#transferConfirmBackdrop');modal.hidden=false;$('#transferConfirmOk').focus();
    }catch(error){
      if(error.status===404)markSellUsername(true);
      transferStatus(error.message||'Could not check that player. No diamonds were transferred.',true);
    }finally{if(submit)submit.disabled=false;}
  }
  async function performTransfer(){
    const pending=pendingTransfer,user=currentUser,button=$('#transferConfirmOk'),cancel=$('#transferConfirmCancel'),backdrop=$('#transferConfirmBackdrop');
    if(!pending||!user)return;
    if(button)button.disabled=true;if(cancel)cancel.disabled=true;
    transferStatus('Sending the transfer securely…',false);
    try{
      const result=await apiPost('/api/account/transfers',{...transferCredentials(user),action:'send',transferId:pending.transferId,recipientId:pending.recipientId,amount:pending.amount});
      if(currentUser?.id!==user.id)return;
      closeTransferConfirm();
      setLocalWalletBalance(user.id,result.senderBalance);
      const at=Number(result.transfer?.at)||Date.now(),recipient=loadUsers().find(item=>item.id===pending.recipientId);
      addTransferRecord(user.id,{id:result.transfer?.id,type:'sent',peer:pending.username,amount:pending.amount,at});
      if(recipient){
        setLocalWalletBalance(recipient.id,result.recipientBalance);
        addTransferRecord(recipient.id,{id:result.transfer?.id,type:'received',peer:user.username,amount:pending.amount,at});
        syncReceivedTransferCredits(recipient.id);
      }
      renderTransferHistory();renderTransactionHistory();
      $('#sellAmount').value='';$('#sellUsername').value='';
      transferStatus(`${formatCoins(pending.amount)} diamonds sent to @${pending.username}.`,false);
      showToast(`Sent ${formatCoins(pending.amount)} diamonds to @${pending.username}`);
      await refreshServerTransfers(user);
    }catch(error){
      transferStatus(error.message||'The transfer could not be completed. No diamonds were moved.',true);
      if(error.status===404)markSellUsername(true);
      await refreshServerTransfers(user);
    }finally{
      if(button)button.disabled=false;if(cancel)cancel.disabled=false;
      if(!backdrop?.hidden)button?.focus();
    }
  }
  async function saveAccountSettings(event){
    event.preventDefault();if(!currentUser)return;
    const status=$('#accountFormStatus'),name=$('#accountName').value.trim(),username=$('#accountUsername').value.trim(),phone=$('#accountPhone').value.trim(),country=$('#accountCountry').value,usdtNetwork=$('#accountUsdtNetwork').value,usdtAddress=$('#accountUsdtAddress').value.trim();
    if(usdtAddress&&(!['TRC20','ERC20','BEP20'].includes(usdtNetwork)||!/^[A-Za-z0-9]{20,128}$/.test(usdtAddress))){status.textContent='Choose a supported network and enter an alphanumeric address (20–128 characters). This is only a local format check.';return;}
    if(usdtNetwork&&!usdtAddress){status.textContent='Enter the USDT address for the selected network, or choose Not connected.';return;}
    const oldPassword=$('#currentPassword').value,newPassword=$('#newPassword').value,confirm=$('#confirmNewPassword').value,users=loadUsers(),normalized=normalizeIdentity(username);
    if(users.some(user=>user.id!==currentUser.id&&normalizeIdentity(user.username)===normalized)){status.textContent='That username is already in use on this browser.';return;}
    let nextPasswordSalt='',nextPasswordHash='';
    if(newPassword||confirm||oldPassword){
      if(!oldPassword||!newPassword||!confirm){status.textContent='Enter your current password and both new-password fields.';return;}
      if(newPassword.length<8){status.textContent='Your new password must have at least 8 characters.';return;}
      if(newPassword!==confirm){status.textContent='The new passwords do not match.';return;}
      try{if(await hashPassword(oldPassword,currentUser.passwordSalt)!==currentUser.passwordHash){status.textContent='Your current password is not correct.';return;}}catch(error){status.textContent=error.message;return;}
      nextPasswordSalt=randomHex(16);nextPasswordHash=await hashPassword(newPassword,nextPasswordSalt);
    }
    try{
      if(!withdrawalWalletState.loaded)await refreshWithdrawalWalletStatus(false);
      const currentDraft=withdrawalWalletState.pending||{network:withdrawalWalletState.approvedNetwork,address:withdrawalWalletState.approvedAddress};
      const walletChanged=usdtNetwork!==(currentDraft.network||'')||usdtAddress!==(currentDraft.address||'');
      if(walletChanged)await apiPost('/api/account/wallet/change',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,network:usdtAddress?usdtNetwork:'',address:usdtAddress});
      if(nextPasswordSalt)await apiPost('/api/account/password/change',{userId:currentUser.id,passwordSalt:currentUser.passwordSalt,passwordHash:currentUser.passwordHash,newPasswordSalt:nextPasswordSalt,newPasswordHash:nextPasswordHash});
      if(walletChanged)await refreshWithdrawalWalletStatus(false);
    }catch(error){status.textContent=error.message||'Could not submit the wallet change for review.';return;}
    currentUser={...currentUser,name,username,phone,country,usdtNetwork:withdrawalWalletState.approvedNetwork,usdtAddress:withdrawalWalletState.approvedAddress,...(nextPasswordSalt?{passwordSalt:nextPasswordSalt,passwordHash:nextPasswordHash}:{})};
    const saved=users.map(user=>user.id===currentUser.id?currentUser:user);
    if(!saveUsers(saved)){status.textContent='Could not save these changes in this browser.';return;}
    sessionStorage.setItem(AUTH_SESSION_KEY,currentUser.id);updateAuthUI();
    $('#currentPassword').value='';$('#newPassword').value='';$('#confirmNewPassword').value='';status.textContent='Profile saved. Any new withdrawal address is pending admin approval.';showToast('Profile saved');
  }
  function logoutUser(){
    if(!currentUser)return;if(!$('#gameOverlay').hidden)closeGamePreview();$('#logoutBackdrop').hidden=true;clearCurrentUserPresence(currentUser.id);stopOwnTyping();try{sessionStorage.removeItem(AUTH_SESSION_KEY);}catch(e){}
    window.kikaDeactivateAccountState?.();referralServerCode='';referralPage=1;currentUser=null;presencePlayers=[];presenceServerTime=0;presenceReceivedAt=0;presenceLastRequest=0;presenceLastPoll=0;pendingRoute=null;withdrawalWalletState={approvedNetwork:'',approvedAddress:'',pending:null,latest:null,loaded:false};refreshWalletForUser();reloadRoomFeatureState();updateAuthUI();try{renderDemoHistory();}catch(e){}history.pushState({view:'home'},'','#home');goHome(false);showToast('You have logged out');scheduleAuthPrompt();
  }
  async function copyReferralLink(){
    const field=$('#referralLink');
    if(!field.value){showToast('Your invite link is loading. Please try again.');return;}
    try {
      if(navigator.clipboard&&window.isSecureContext) await navigator.clipboard.writeText(field.value);
      else { field.focus(); field.select(); const copied=document.execCommand('copy'); field.setSelectionRange(0,0); if(!copied) throw new Error('Copy unavailable'); }
      showToast('Your unique invite link is copied');
    } catch(e) { field.focus(); field.select(); showToast('Link selected — copy it to share'); }
  }
  function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400);}
  let adBlockFocusReturn=null, adBlockDetected=false;
  function ensureAdBlockBait(){
    let bait=$('#adBlockBait');
    if(!bait){
      bait=document.createElement('div');
      bait.id='adBlockBait';
      bait.className='adblock-bait adsbox ad-unit ad-banner adsbygoogle';
      bait.setAttribute('aria-hidden','true');
      document.body.appendChild(bait);
    }
    return bait;
  }
  function setAdBlockGate(active,message=''){
    const gate=$('#adBlockGate'), app=$('#app');
    if(active){
      if(gate.hidden){
        adBlockDetected=true;
        adBlockFocusReturn=document.activeElement;
        gate.hidden=false;
        app.inert=true;
        app.setAttribute('aria-hidden','true');
        document.body.classList.add('adblock-active');
        requestAnimationFrame(()=>$('#adBlockRetry').focus());
      }
      if(message) $('#adBlockStatus').textContent=message;
      return;
    }
    if(!gate.hidden){
      gate.hidden=true;
      app.inert=false;
      app.removeAttribute('aria-hidden');
      document.body.classList.remove('adblock-active');
      const previous=adBlockFocusReturn;
      if(previous&&previous!==document.body&&previous.isConnected&&!previous.closest('[inert]')) previous.focus({preventScroll:true});
      adBlockFocusReturn=null;
      if(adBlockDetected) showToast('Thanks for supporting HyperPlay-Arcade');
      adBlockDetected=false;
    }
  }
  function checkAdBlocker(){
    const bait=ensureAdBlockBait(), style=getComputedStyle(bait), rect=bait.getBoundingClientRect();
    const blocked=!document.body.contains(bait)||style.display==='none'||style.visibility==='hidden'||Number(style.opacity)===0||bait.offsetWidth<8||bait.offsetHeight<8||rect.width<8||rect.height<8;
    if(blocked) setAdBlockGate(true,'The page is paused until this check can see the ad slot. Turn off blocking for this site, then recheck.');
    else setAdBlockGate(false);
    return blocked;
  }
  function filterGames(){
    const query=normalizeSearchText(search.value);
    const filtered=games.filter(game=>matchesSearchText(`${game.name} ${game.provider} ${game.category} ${(game.secondaryCategories||[]).join(' ')}`,query));
    showingAll=!!query;renderTracks(filtered);
  }
  await loadServerCatalog();
  updateWalletUI(); renderTracks(); renderRelated(); renderLeaderboard();
  // Route restores, so direct URLs and browser back/forward obey the same sign-in gate.
  function routeFromHash(){
    const pathGameRoute=location.pathname.match(/^\/game\/([^/]+)\/?$/),pathGameSlug=pathGameRoute?decodeURIComponent(pathGameRoute[1]):'',pathInfo=location.pathname.replace(/\/+$/,'')||'/',pathInfoHash=appHashForPath(pathInfo),hash=location.hash||pathInfoHash||(pathGameRoute?`#game/${pathGameSlug}`:'#home'),leaderboardGameRoute=hash.match(/^#leaderboard-game\/([^/]+)\/([a-z0-9-]+)$/),playerRoute=hash.match(/^#player\/([^/]+)$/),route=hash.match(/^#game\/(.+)$/),demoRoute=hash.match(/^#play\/([a-z0-9-]+)$/),roomRoute=hash.match(/^#room\/([a-z0-9-]+)$/),catalogRoute=hash.match(/^#games(?:\/([a-z0-9-]+))?$/);
    const publicDirectGame=!!(pathGameRoute&&!location.hash),publicInfoRoute=hash==='#about'||hash==='#support';
    if(!currentUser&&hash!=='#home'&&!publicDirectGame&&!catalogRoute&&!publicInfoRoute){
      pendingRoute=hash;history.replaceState({view:'home'},'','#home');goHome(false);openAuthModal('signin');return;
    }
    if(hash==='#daily')openDaily(false);else if(hash==='#vip-games')openVipGames(false);else if(hash==='#messages')openMessages(false);else if(hash==='#find-friends')openFriendDirectory(false);else if(hash==='#exchange')openExchange(false);else if(hash==='#about')openAbout(false);else if(hash==='#refer')openRefer(false);else if(hash==='#profile')openProfile(false);else if(hash==='#achievements')openAchievements(false);else if(hash==='#transactions')openTransferHistory(false);else if(hash==='#ranks')openRank(false);else if(hash==='#vip')openVip(false);else if(hash==='#support')openSupport(false);else if(catalogRoute)openCatalog(false,catalogRoute[1]||'all');else if(hash==='#favorites')openFavorites(false);else if(hash==='#news')openNews(false);else if(playerRoute)openPublicPlayerProfile(decodeURIComponent(playerRoute[1]),false);else if(leaderboardGameRoute){const userId=decodeURIComponent(leaderboardGameRoute[1]),g=allDetailGames.find(x=>x.id===leaderboardGameRoute[2]);if(g)openGame(g,false,userId);else openPublicPlayerProfile(userId,false);}else if(roomRoute)openVipRoomPage(roomRoute[1],false,false);else if(demoRoute)openDemoGame(demoRoute[1],false);else if(route){const key=decodeURIComponent(route[1]),g=allDetailGames.find(x=>x.id===key||x.slug===key);if(g)openGame(g,false);else goHome(false);}else goHome(false);
  }
  captureReferralCodeFromUrl();
  ensureAllReferralCodes();
  updateAuthUI();
  renderDiamondPackUsage();
  try{routeFromHash();}finally{
    const remaining=Math.max(0,APP_BOOT_MIN_MS-(performance.now()-APP_BOOT_STARTED_AT));
    if(remaining)await new Promise(resolve=>window.setTimeout(resolve,remaining));
    document.documentElement.classList.add('app-boot-completing');
    await new Promise(resolve=>window.setTimeout(resolve,260));
    document.documentElement.classList.remove('app-booting','app-boot-completing');
  }
  if(currentUser)renderReferralDashboard();
  if(currentUser){syncServerAccount(currentUser).then(async()=>{await refreshWithdrawalWalletStatus(false);await refreshServerRecords();}).catch(error=>{if(error.status===403){showToast(/deleted by an admin/i.test(error.message)?'This account was deleted. Create a new account to continue.':'This account is blocked by an administrator.');logoutUser();}});}
  let serverAccountCheckBusy=false;
  let lastAccountCheckAt=Date.now();
  const accountCheck=async()=>{
    if(!currentUser||serverAccountCheckBusy||document.hidden)return;serverAccountCheckBusy=true;lastAccountCheckAt=Date.now();
    try{await syncServerAccount(currentUser);await refreshWithdrawalWalletStatus(false);await refreshServerRecords();}
    catch(error){if(error.status===403){showToast(/deleted by an admin/i.test(error.message)?'This account was deleted. Create a new account to continue.':'This account is blocked by an administrator.');logoutUser();}}
    finally{serverAccountCheckBusy=false;}
  };
  window.setInterval(accountCheck,120000);
  window.setInterval(()=>{if(currentUser&&!document.hidden)refreshServerTransfers(currentUser);},30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshServerTransfers(currentUser);if(Date.now()-lastAccountCheckAt>45000)accountCheck();}});
  window.addEventListener('pagehide',()=>{stopOwnTyping();});
  window.addEventListener('pageshow',()=>{queuePresence({force:true});updateOwnTypingStatus();syncPrivateMessages({force:true});});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)queuePresence({force:true});});
  window.setInterval(()=>{refreshOwnTypingStatus();syncTypingIndicator();if(!messagesView.hidden||!friendDirectoryView.hidden)syncPrivateMessages();},4000);
  window.setInterval(()=>{
    recordCurrentUserPresence();
    syncOnlineStatusIndicators();
    if(!messagesView.hidden)renderMessages();
    if(!friendDirectoryView.hidden)renderFriendDirectory();
  },15000);
  window.setInterval(()=>{if(currentUser&&!document.hidden)renderReferralDashboard();},15000);
  window.addEventListener('focus',()=>{processPendingReferralRewards();if(!referView.hidden)renderReferralDashboard();updateOwnTypingStatus();});
  window.addEventListener('popstate',routeFromHash);
  window.addEventListener('hashchange',routeFromHash);
  window.addEventListener('storage',event=>{
    if(!currentUser||!event.key)return;
    if(event.key===AUTH_USERS_KEY&&!friendDirectoryView.hidden)renderFriendDirectory();
    if(event.key.startsWith(`${PRESENCE_KEY}:`)){if(!messagesView.hidden)renderMessages();if(!friendDirectoryView.hidden)renderFriendDirectory();}
    if(event.key===privateInboxKey(currentUser.id)){updateMessageIndicators();if(!messagesView.hidden)renderMessages();if(!friendDirectoryView.hidden)renderFriendDirectory();}
    if(event.key===privateReadKey(currentUser.id)){updateMessageIndicators();if(!messagesView.hidden)renderMessages();if(!friendDirectoryView.hidden)renderFriendDirectory();}
    if(event.key.startsWith(BLOCKS_KEY)&&!messagesView.hidden)renderMessages();
  });
  document.addEventListener('click',e=>{
    if(guardGuestInteraction(e))return;
    const newsBell=e.target.closest('[data-open-news]');if(newsBell){openNews();return;}
    const brandLink=e.target.closest('.brand');if(brandLink){e.preventDefault();goHome();return;}
    const demoCard=e.target.closest('[data-demo-game]');if(demoCard){openDemoGame(demoCard.dataset.demoGame);return;}
    if(e.target.closest('[data-open-wallet]')){openExchange();return;}
    const favorite=e.target.closest('[data-favorite-game]');if(favorite){e.preventDefault();e.stopPropagation();toggleFavorite(favorite.dataset.favoriteGame);return;}
    const catalogCard=e.target.closest('[data-catalog-game]');if(catalogCard){const g=allDetailGames.find(x=>x.id===catalogCard.dataset.catalogGame);if(g)openGame(g);return;}
    const card=e.target.closest('[data-game]');
    if(card){const g=allDetailGames.find(x=>x.id===card.dataset.game);if(g)openGame(g);return;}
    const back=e.target.closest('#backToLobby');if(back){gameReturnView==='favorites'?openFavorites():gameReturnView==='games'?openCatalog():goHome();return;}
    const scroll=e.target.closest('[data-scroll]');if(scroll){const el=document.getElementById(scroll.dataset.scroll);if(el)el.scrollBy({left:(scroll.dataset.direction==='right'?1:-1)*Math.max(230,el.clientWidth*.72),behavior:'smooth'});return;}
    const homeAll=e.target.closest('[data-home-view-all]');if(homeAll){const sectionId=homeAll.dataset.homeViewAll.replace(/^home-/,'');openCatalog(true,homepageViewAllFilter(sectionId));return;}
    const see=e.target.closest('[data-see-all]');if(see){openCatalog(true,see.dataset.seeAll==='popular'?'popular':'playing');return;}
    const favoriteBrowse=e.target.closest('#browseGamesFromFavorites');if(favoriteBrowse){openCatalog();return;}
    const catalogPageButton=e.target.closest('[data-catalog-page]');if(catalogPageButton){const value=catalogPageButton.dataset.catalogPage;const pageCount=Math.max(1,Math.ceil(Number($('#catalogResultCount').textContent)/CATALOG_PAGE_SIZE));catalogPage=value==='previous'?catalogPage-1:value==='next'?catalogPage+1:Number(value);catalogPage=Math.min(Math.max(1,catalogPage),pageCount);renderCatalog();$('#mainContent').scrollTo({top:0,behavior:'smooth'});return;}
    const catalogFilter=e.target.closest('[data-catalog-filter]');if(catalogFilter){activeCatalogFilter=catalogFilter.dataset.catalogFilter;catalogPage=1;$$('.games-category').forEach(button=>{const selected=button===catalogFilter;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});if(!gamesView.hidden)history.pushState({view:'games',filter:activeCatalogFilter},'',activeCatalogFilter==='all'?'#games':`#games/${activeCatalogFilter}`);renderCatalog();return;}
    const relatedBtn=e.target.closest('[data-related]');if(relatedBtn){const g=relatedGames.find(x=>x.id===relatedBtn.dataset.related);if(g)openGame(g);return;}
    const aboutHome=e.target.closest('[data-about-home]');if(aboutHome){goHome();return;}
    const category=e.target.closest('[data-category]');if(category){const value=category.dataset.category;if(value==='Search'){(gamesView.hidden?search:$('#catalogSearch')).focus();return;}if(value==='Chat'){if(!detailView.hidden){const open=workspace.classList.toggle('chat-open');mobileChatToggle.setAttribute('aria-expanded',String(open));mobileChatToggle.classList.toggle('active',open);}else showToast('Open a game to use General Chat');return;}if(value==='Profile'){openProfile();return;}if(value==='Messages'){openMessages();return;}if(value==='News'){openNews();return;}if(value==='Rank System'){openRank();return;}if(value==='VIP Club'){openVip();return;}if(value==='Support'){openSupport();return;}if(value==='Games'){openCatalog();return;}if(value==='Favorites'){openFavorites();return;}if(value==='About Us'){openAbout();return;}if(value==='Refer & Earn'){openRefer();return;}if(value==='All games'){search.value='';filterGames();goHome();return;}activeCategory=value;$$('.side-link').forEach(x=>x.classList.toggle('selected',x.dataset.category===value));showToast(`${value} selected`);if(value==='Promotions'||value==='Free Boxes'){goHome();activeCategory=value;$$('.side-link').forEach(x=>x.classList.toggle('selected',x.dataset.category===value));$('#popularSection').scrollIntoView({behavior:'smooth',block:'start'});}return;}
    const referTrigger=e.target.closest('[data-open-refer]');if(referTrigger){openRefer();return;}
    if(e.target.closest('[data-vip-games]')){openVipGames();return;}
    const toast=e.target.closest('[data-toast]');if(toast){showToast(toast.dataset.toast);return;}
    if(e.target.closest('[data-modal]')){const name=e.target.closest('[data-modal]').dataset.modal;$('#modalTitle').textContent=name==='deposit'?'Deposit':'Wallet';$('#modalMessage').textContent='This is a front-end preview. No payment is collected and wallet actions are not connected.';$('#modalBackdrop').hidden=false;return;}
  });
  search.addEventListener('input',()=>{if(!gamesView.hidden){catalogPage=1;$('#catalogSearch').value=search.value;renderCatalog();}else if(detailView.hidden&&aboutView.hidden&&exchangeView.hidden&&referView.hidden&&profileView.hidden&&messagesView.hidden&&rankView.hidden&&vipView.hidden&&supportView.hidden&&vipRoomPage.hidden&&demoGameView.hidden)filterGames();});
  $('#catalogSearch').addEventListener('input',e=>{search.value=e.currentTarget.value;catalogPage=1;renderCatalog();});
  $('#focusSearch').addEventListener('click',()=>(gamesView.hidden?search:$('#catalogSearch')).focus());
  $('#adBlockRetry').addEventListener('click',()=>{
    $('#adBlockStatus').textContent='Checking the ad slot…';
    window.setTimeout(checkAdBlocker,180);
  });
  window.setTimeout(checkAdBlocker,500);
  window.setInterval(checkAdBlocker,2000);
  $('#referralLink').value=getReferralLink();
  $('#referralLink').addEventListener('click',e=>e.currentTarget.select());
  $('#referralPagination').addEventListener('click',event=>{const button=event.target.closest('[data-referral-page]');if(button&&!button.disabled)renderReferralDashboard(Number(button.dataset.referralPage));});
  $('#copyReferral').addEventListener('click',copyReferralLink);
  $('#shareReferral').addEventListener('click',async()=>{
    if(!getReferralLink()){showToast('Your invite link is loading. Please try again.');return;}
    const payload={title:'Join HyperPlay-Arcade',text:'Come play with me on HyperPlay-Arcade.',url:getReferralLink()};
    if(navigator.share){try{await navigator.share(payload);}catch(e){if(e.name!=='AbortError') await copyReferralLink();}}
    else await copyReferralLink();
  });
  $('#startSharing').addEventListener('click',()=>{const target=$('#referralShare');target.scrollIntoView({behavior:'smooth',block:'center'});$('#referralLink').focus({preventScroll:true});});
  $('#clearSearch').addEventListener('click',()=>{search.value='';showingAll=false;renderTracks();});
  $('#clearCatalogSearch').addEventListener('click',()=>{search.value='';$('#catalogSearch').value='';activeCatalogFilter='all';catalogPage=1;$$('.games-category').forEach(button=>{const selected=button.dataset.catalogFilter==='all';button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});history.replaceState({view:'games',filter:'all'},'','#games');renderCatalog();});
  $('#balanceButton').addEventListener('click',()=>openExchange());
  $('#depositButton').addEventListener('click',openDiamondPackSection);
  $('#exchangeBack').addEventListener('click',()=>goHome());
  $('#withdrawalAmount').addEventListener('input',updateWithdrawalUI);
  $('#withdrawalAgree').addEventListener('change',updateWithdrawalUI);
  $('#withdrawalForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const amount=Number($('#withdrawalAmount').value),wallet=getUsdtWallet();
    if(!currentUser){showToast('Sign in before requesting a withdrawal.');openAuthModal('signin');return;}
    if(!wallet.connected){updateWithdrawalUI();showToast('Connect a USDT wallet in Profile before requesting.');return;}
    if(!Number.isSafeInteger(amount)||amount<withdrawalMinimum||amount>Math.floor(demoBalance)){updateWithdrawalUI();showToast(`A minimum of ${formatCoins(withdrawalMinimum)} diamonds is required.`);return;}
    if(!$('#withdrawalAgree').checked){showToast('Confirm the request terms before continuing.');return;}
    const submit=$('#withdrawalSubmit');submit.disabled=true;submit.textContent='Submitting request…';
    try{
      const result=await apiPost('/api/account/withdrawals',{userId:currentUser.id,diamonds:amount,network:wallet.network,address:wallet.address});
      setLocalWalletBalance(currentUser.id,result.diamonds);
      const requests=loadWithdrawalRequests();requests.unshift(result.request);localStorage.setItem(withdrawalRequestsStorageKey(),JSON.stringify(requests));
      $('#withdrawalAmount').value='';$('#withdrawalAgree').checked=false;updateExchangeEstimate();renderWithdrawalStatus();renderTransferHistory();renderTransactionHistory();
      showToast(`Request ${result.request.id} submitted. Diamonds are held pending admin review.`);openTransferHistory();refreshServerRecords();
    }catch(error){showToast(`Withdrawal request was not submitted: ${error.message}`);}
    finally{submit.disabled=false;updateWithdrawalUI();}
  });
  $('#levelNewsPrevious').addEventListener('click',()=>{newsPage=Math.max(1,newsPage-1);renderLevelNews();$('#levelNewsTitle').scrollIntoView({behavior:'smooth',block:'start'});});
  $('#levelNewsNext').addEventListener('click',()=>{newsPage++;renderLevelNews();$('#levelNewsTitle').scrollIntoView({behavior:'smooth',block:'start'});});
  $('#demoBetAmount').addEventListener('input',()=>{if(activeDemoGame==='plinko'&&!demoRoundBusy)plinkoStatusIsResult=false;updateDemoBetControls();});
  $$('.demo-bet-presets [data-bet-amount]').forEach(button=>button.addEventListener('click',()=>{$('#demoBetAmount').value=button.dataset.betAmount;if(activeDemoGame==='plinko'&&!demoRoundBusy)plinkoStatusIsResult=false;updateDemoBetControls();}));
  $('#placeDemoBet').addEventListener('click',playDemoRound);
  $('#diceNumberGrid').addEventListener('click',e=>{
    const cell=e.target.closest('.dice-number-cell');if(!cell||activeDemoGame==='plinko'||demoRoundBusy||diceBoardLocked)return;
    const index=Number(cell.dataset.diceIndex);
    if(dicePicks.has(index)){dicePicks.delete(index);cell.classList.remove('is-selected');cell.setAttribute('aria-pressed','false');}
    else if(dicePicks.size<5){dicePicks.add(index);cell.classList.add('is-selected');cell.setAttribute('aria-pressed','true');}
    else {showToast('Choose exactly five numbers. Remove one first.');return;}
    updateDemoBetControls();
  });
  $('#newDiceBoard').addEventListener('click',newDiceBoard);
  $('#backFromDemo').addEventListener('click',()=>demoReturnView==='vip'?openVip():goHome());
  $('#connectUsdtFromWallet').addEventListener('click',()=>{openProfile();window.setTimeout(()=>{const field=$('#accountUsdtAddress');field.scrollIntoView({behavior:'smooth',block:'center'});field.focus({preventScroll:true});},80);});
  let gamePreviewTrigger=null,gameStayBackendConnected=false,gameStayLocalFallback=false,gameStayRequestBusy=false,gameStayClaimBusy=false,gameStayNextRewardAt=0,gameStayLastCheckAt=0,gameStayPaused=false,gameStayPausePending=false,gameStayServiceError=false;
  function gameStayIdentity(){
    if(currentUser){const identity=normalizeIdentity(currentUser.email||currentUser.username);if(identity)return `account:${identity}`;}
    const guestKey='kikabet-game-stay-guest-id-v1';
    try{let guestId=localStorage.getItem(guestKey);if(!guestId){guestId=randomHex(16);localStorage.setItem(guestKey,guestId);}return `guest:${guestId}`;}catch(e){return 'guest:session';}
  }
  function localRewardDateKey(date=new Date()){
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  }
  function previousLocalRewardDate(today=localRewardDateKey()){
    const [year,month,day]=today.split('-').map(Number),date=new Date(year,month-1,day);
    date.setDate(date.getDate()-1);return localRewardDateKey(date);
  }
  function localDailyRewardKey(){return `${DAILY_STREAK_KEY}:${gameStayIdentity()}`;}
  function loadLocalDailyStreak(){
    try{const state=JSON.parse(localStorage.getItem(localDailyRewardKey())||'null');if(state&&typeof state.lastClaimDate==='string'&&Number.isInteger(state.dayIndex))return state;}catch(e){}
    return null;
  }
  function localDailyRewardStatus(today=localRewardDateKey()){
    const saved=loadLocalDailyStreak(),lastDate=saved?.lastClaimDate||'',lastDay=Number(saved?.dayIndex)||0,claimedToday=lastDate===today;
    const dayIndex=claimedToday?lastDay:(lastDate===previousLocalRewardDate(today)&&lastDay>=1&&lastDay<=7?(lastDay%7)+1:1);
    return {today,claimedToday,dayIndex,reward:claimedToday?DAILY_STREAK_REWARDS[lastDay-1]||0:DAILY_STREAK_REWARDS[dayIndex-1],lastClaimDate:lastDate||null};
  }
  async function requestDailyReward(action){
    const response=await fetch(`/api/daily-rewards/${action}`,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({accountKey:gameStayIdentity(),today:localRewardDateKey()})});
    if(!response.ok)throw new Error(`Daily reward service returned ${response.status}`);
    return response.json();
  }
  async function fetchDailyRewardStatus(){
    const today=localRewardDateKey();
    try{const status=await requestDailyReward('status');dailyRewardBackendConnected=true;dailyRewardLocalFallback=false;return status;}
    catch(error){if(dailyRewardBackendConnected)return {today,offline:true};dailyRewardLocalFallback=true;return localDailyRewardStatus(today);}
  }
  function renderDailyRewardCards(status){
    const week=$('#dailyRewardsWeek');if(!week)return;
    const unavailable=!status||Boolean(status.offline);
    week.innerHTML=DAILY_STREAK_REWARDS.map((reward,index)=>{
      const day=index+1,completed=!unavailable&&(day<status.dayIndex||(status.claimedToday&&day===status.dayIndex)),active=!unavailable&&!status.claimedToday&&day===status.dayIndex;
      const className=`daily-reward-day${active?' is-current':''}${completed?' is-claimed':''}${!active&&!completed?' is-locked':''}`;
      const action=active?`<button class="daily-reward-action" type="button" data-claim-daily="${day}">Claim ${reward}</button>`:`<button class="daily-reward-action" type="button" disabled>${completed?'Claimed ✓':'Locked'}</button>`;
      return `<article class="${className}" style="--day-index:${day}"><small>DAY ${day}</small><span class="daily-reward-gem"><svg class="diamond-svg" aria-hidden="true"><use href="#premiumDiamond"></use></svg></span><strong>${reward}</strong><em>diamonds</em>${action}</article>`;
    }).join('');
    const message=$('#dailyRewardsStatus');
    message.classList.toggle('is-error',unavailable);
    if(unavailable)message.textContent='Daily rewards are temporarily unavailable. Please try again when the server is online.';
    else if(status.claimedToday)message.textContent=`Day ${status.dayIndex} claimed. New diamonds will be available at 12:00 AM.`;
    else message.textContent=`Day ${status.dayIndex} reward: ${status.reward} diamonds are ready to claim.`;
  }
  async function refreshDailyRewardStatus(){
    const status=await fetchDailyRewardStatus();dailyRewardStatusCache=status;renderDailyRewardCards(status);return status;
  }
  function openDailyRewards(){
    const backdrop=$('#dailyRewardsBackdrop');backdrop.hidden=false;backdrop.classList.remove('is-opening');void backdrop.offsetWidth;backdrop.classList.add('is-opening');
    $('#dailyRewardsStatus').textContent='Checking today’s reward…';$('#dailyRewardsWeek').innerHTML='';refreshDailyRewardStatus();
    $('#dailyRewardsClose').focus({preventScroll:true});
  }
  function closeDailyRewards(){const backdrop=$('#dailyRewardsBackdrop');if(backdrop)backdrop.hidden=true;}
  function awardDailyReward(dayIndex,reward){
    const credited=Math.min(Number(reward)||0,Math.max(0,MAX_DEMO_BALANCE-demoBalance));
    if(credited<=0){showToast('Your wallet is full. Spend some diamonds before claiming another reward.');return;}
    demoBalance=Math.round((demoBalance+credited)*100)/100;saveDemoBalance();
    addDiamondEarning(credited,`Daily streak reward · Day ${dayIndex}`);
    showToast(`Day ${dayIndex} claimed: +${formatCoins(credited)} diamonds.`);
  }
  async function claimDailyReward(dayIndex){
    if(dailyRewardRequestBusy)return;
    if(MAX_DEMO_BALANCE-demoBalance<=0){showToast('Your wallet is full. Spend some diamonds before claiming.');return;}
    const today=localRewardDateKey(),status=dailyRewardStatusCache&&dailyRewardStatusCache.today===today?dailyRewardStatusCache:await refreshDailyRewardStatus();
    if(!status||status.offline||status.claimedToday||Number(status.dayIndex)!==Number(dayIndex))return;
    dailyRewardRequestBusy=true;
    try{
      let result;
      if(dailyRewardBackendConnected){result=await requestDailyReward('claim');}
      else if(dailyRewardLocalFallback){
        const fresh=localDailyRewardStatus(today);
        if(fresh.claimedToday||fresh.dayIndex!==Number(dayIndex))result={...fresh,justClaimed:false};
        else{
          try{localStorage.setItem(localDailyRewardKey(),JSON.stringify({lastClaimDate:today,dayIndex:Number(dayIndex),claimedAt:Date.now()}));}
          catch(error){showToast('Could not save today’s reward in this browser.');return;}
          result={...localDailyRewardStatus(today),justClaimed:true};
        }
      }else return;
      dailyRewardStatusCache=result;
      if(result.justClaimed)awardDailyReward(result.dayIndex,result.reward);
      renderDailyRewardCards(result);
    }catch(error){
      dailyRewardStatusCache={today,offline:true};renderDailyRewardCards(dailyRewardStatusCache);
    }finally{dailyRewardRequestBusy=false;}
  }
  function localGameStayTimerKey(){return `${GAME_STAY_KEY}:timer:${gameStayIdentity()}`;}
  function loadLocalGameStayTimer(){
    try{const state=JSON.parse(localStorage.getItem(localGameStayTimerKey())||'null');if(state&&Number.isFinite(Number(state.nextRewardAt))){if(Number(state.intervalMs)!==GAME_STAY_INTERVAL_MS){const migrated={nextRewardAt:Date.now()+GAME_STAY_INTERVAL_MS,paused:!!state.paused,remainingMs:GAME_STAY_INTERVAL_MS};saveLocalGameStayTimer(migrated.nextRewardAt,migrated.paused,migrated.remainingMs);return migrated;}return {nextRewardAt:Number(state.nextRewardAt),paused:!!state.paused,remainingMs:Math.max(0,Number(state.remainingMs)||0)};}}catch(e){}
    return null;
  }
  function saveLocalGameStayTimer(nextRewardAt,paused=false,remainingMs=0){try{localStorage.setItem(localGameStayTimerKey(),JSON.stringify({nextRewardAt,paused,remainingMs,intervalMs:GAME_STAY_INTERVAL_MS}));}catch(e){}}
  async function requestGameStay(action){
    const response=await fetch(`/api/game-stay/${action}`,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',keepalive:action==='pause',body:JSON.stringify({accountKey:gameStayIdentity()})});
    if(!response.ok)throw new Error(`Game-stay service returned ${response.status}`);
    return response.json();
  }
  async function startGameStayTracking(){
    if(!currentUser||gameStayRequestBusy||$('#gameOverlay').hidden)return;
    gameStayRequestBusy=true;
    try{
      const state=await requestGameStay('open');
      const deadline=Number(state.nextRewardAt);if(!Number.isFinite(deadline)||deadline<=0)throw new Error('Timer service returned an invalid deadline.');
      gameStayBackendConnected=true;gameStayLocalFallback=false;gameStayServiceError=false;
      gameStayNextRewardAt=deadline;gameStayPaused=Boolean(state.paused)||gameStayPausePending||!gameStayPageActive();
      saveLocalGameStayTimer(gameStayNextRewardAt,gameStayPaused,Number(state.remainingMs)||0);
    }catch(error){
      if(!gameStayBackendConnected){
        gameStayLocalFallback=true;
        const local=loadLocalGameStayTimer(),now=Date.now();
        const localRemaining=local?.paused?Number(local.remainingMs):Number(local?.nextRewardAt)-now;
        const remaining=Math.max(0,Math.min(GAME_STAY_INTERVAL_MS,Number.isFinite(localRemaining)?localRemaining:GAME_STAY_INTERVAL_MS));
        gameStayPaused=gameStayPausePending||!gameStayPageActive();
        gameStayNextRewardAt=now+(gameStayPaused?remaining:(local?.paused?remaining:Math.max(0,Number(local?.nextRewardAt)-now)||GAME_STAY_INTERVAL_MS));
        saveLocalGameStayTimer(gameStayNextRewardAt,gameStayPaused,gameStayPaused?remaining:0);
      }
    }finally{gameStayRequestBusy=false;if(gameStayPausePending)flushGameStayPause();updateGameStayCountdown();}
  }
  function gameStayPageActive(){return document.visibilityState!=='hidden';}
  async function flushGameStayPause(){
    if(!gameStayPausePending||!gameStayPaused||gameStayRequestBusy||gameStayClaimBusy)return;
    gameStayPausePending=false;
    const remainingMs=Math.max(0,Math.min(GAME_STAY_INTERVAL_MS,gameStayNextRewardAt-Date.now()));
    saveLocalGameStayTimer(gameStayNextRewardAt,true,remainingMs);
    if(gameStayBackendConnected){
      gameStayRequestBusy=true;
      try{const state=await requestGameStay('pause');gameStayNextRewardAt=Number(state.nextRewardAt)||gameStayNextRewardAt;saveLocalGameStayTimer(gameStayNextRewardAt,true,Number(state.remainingMs)||remainingMs);}
      catch(error){gameStayBackendConnected=false;gameStayLocalFallback=true;}
      finally{gameStayRequestBusy=false;updateGameStayCountdown();if(gameStayPageActive()&&!$('#gameOverlay').hidden)resumeGameStayTracking();}
    }
  }
  function pauseGameStayTracking(){
    if(!currentUser||$('#gameOverlay').hidden||gameStayPaused)return;
    gameStayPaused=true;gameStayPausePending=true;
    const remainingMs=Math.max(0,Math.min(GAME_STAY_INTERVAL_MS,gameStayNextRewardAt-Date.now()));
    saveLocalGameStayTimer(gameStayNextRewardAt,true,remainingMs);
    if(!gameStayRequestBusy&&!gameStayClaimBusy)flushGameStayPause();
  }
  async function resumeGameStayTracking(){
    if(!currentUser||$('#gameOverlay').hidden||!gameStayPaused||!gameStayPageActive())return;
    if(gameStayPausePending){if(!gameStayRequestBusy&&!gameStayClaimBusy)flushGameStayPause();return;}
    if(gameStayRequestBusy||gameStayClaimBusy)return;
    gameStayRequestBusy=true;
    try{
      if(gameStayBackendConnected){
        const state=await requestGameStay('resume');
        gameStayNextRewardAt=Number(state.nextRewardAt)||gameStayNextRewardAt;gameStayPaused=Boolean(state.paused);
        saveLocalGameStayTimer(gameStayNextRewardAt,gameStayPaused,Number(state.remainingMs)||0);
        if(!gameStayPageActive()&&!gameStayPaused)pauseGameStayTracking();
      }else if(gameStayLocalFallback){
        const local=loadLocalGameStayTimer(),remainingMs=Math.max(0,Math.min(GAME_STAY_INTERVAL_MS,local?.paused?local.remainingMs:gameStayNextRewardAt-Date.now()));
        gameStayNextRewardAt=Date.now()+remainingMs;gameStayPaused=false;saveLocalGameStayTimer(gameStayNextRewardAt,false,0);
      }else{gameStayPaused=false;gameStayRequestBusy=false;await startGameStayTracking();return;}
    }catch(error){
      gameStayBackendConnected=false;gameStayLocalFallback=true;
      const local=loadLocalGameStayTimer(),remainingMs=Math.max(0,Math.min(GAME_STAY_INTERVAL_MS,local?.remainingMs||gameStayNextRewardAt-Date.now()));
      gameStayNextRewardAt=Date.now()+remainingMs;gameStayPaused=false;saveLocalGameStayTimer(gameStayNextRewardAt,false,0);
    }finally{gameStayRequestBusy=false;if(gameStayPausePending)flushGameStayPause();updateGameStayCountdown();}
  }
  function syncGameStayVisibility(){
    if(!currentUser||$('#gameOverlay').hidden)return;
    if(gameStayPageActive()){if(gameStayPaused)resumeGameStayTracking();}
    else pauseGameStayTracking();
    updateGameStayCountdown();
  }
  function awardGameStayReward(){
    if(!currentUser)return;
    const game=activeGame||games[0],credited=Math.min(GAME_STAY_REWARD,Math.max(0,MAX_DEMO_BALANCE-demoBalance));
    if(credited<=0){showToast('Your wallet has reached its diamond limit.');return;}
    const at=Date.now();
    recordGameStayReward(game,credited,at);
    demoBalance=Math.round((demoBalance+credited)*100)/100;saveDemoBalance();
    addDiamondEarning(credited,`Game stay reward · ${game.name}`);
    showToast(`${formatCoins(credited)} diamonds earned for staying in ${game.name}.`);
    renderLeaderboard();
  }
  async function tickGameStayReward(){
    if(!currentUser||$('#gameOverlay').hidden)return;
    if(!gameStayPageActive()){pauseGameStayTracking();return;}
    if(gameStayPaused||gameStayRequestBusy||gameStayClaimBusy)return;
    if(!gameStayNextRewardAt){await startGameStayTracking();if(!gameStayNextRewardAt)return;}
    const now=Date.now();
    if(now<gameStayNextRewardAt||now-gameStayLastCheckAt<4000)return;
    gameStayLastCheckAt=now;gameStayClaimBusy=true;
    try{
      let count=0;
      if(gameStayBackendConnected){
        const state=await requestGameStay('claim');
        count=Math.max(0,Math.floor(Number(state.claimedRewards)||0));
        gameStayNextRewardAt=Number(state.nextRewardAt)||gameStayNextRewardAt;
        gameStayServiceError=false;
        if(state.paused){gameStayPaused=true;saveLocalGameStayTimer(gameStayNextRewardAt,true,Number(state.remainingMs)||0);if(gameStayPageActive())window.setTimeout(resumeGameStayTracking,0);}
        else saveLocalGameStayTimer(gameStayNextRewardAt,false,0);
      }else if(gameStayLocalFallback){
        const local=loadLocalGameStayTimer()||{nextRewardAt:gameStayNextRewardAt};
        if(!local.paused&&now>=local.nextRewardAt){count=1;gameStayNextRewardAt=now+GAME_STAY_INTERVAL_MS;saveLocalGameStayTimer(gameStayNextRewardAt,false,0);}
      }
      if(count>0)awardGameStayReward();
    }catch(error){
      // Keep the authoritative timer and retry; expose the error in the popup status.
      gameStayServiceError=true;
      if(!gameStayBackendConnected)gameStayLocalFallback=true;
    }finally{gameStayClaimBusy=false;if(gameStayPausePending)flushGameStayPause();updateGameStayCountdown();}
  }
  function updateGameStayCountdown(){
    const status=$('#gameRewardTimer');if(!status)return;
    if(!currentUser){status.textContent='Sign in to earn 5 diamonds every minute';status.dataset.state='signin';return;}
    if($('#gameOverlay').hidden){status.textContent='5 diamonds every 3 active minutes';status.dataset.state='idle';return;}
    if(gameStayServiceError){status.textContent='Reward check failed · retrying';status.dataset.state='error';return;}
    let remainingMs;
    if(gameStayPaused){const local=loadLocalGameStayTimer();remainingMs=Number(local?.remainingMs)||Math.max(0,gameStayNextRewardAt-Date.now());}
    else remainingMs=Math.max(0,gameStayNextRewardAt-Date.now());
    if(!gameStayNextRewardAt&&!gameStayPaused){status.textContent='Starting 3-minute reward timer…';status.dataset.state='starting';return;}
    const seconds=Math.ceil(remainingMs/1000),clock=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
    if(gameStayPaused){status.textContent=`Paused · ${clock} left`;status.dataset.state='paused';}
    else if(remainingMs<=0){status.textContent='Reward processing…';status.dataset.state='pending';}
    else{status.textContent=`5 diamonds in ${clock}`;status.dataset.state='active';}
  }
  function setGamePreviewExpanded(expanded){
    const overlay=$('#gameOverlay'),modal=$('#gameModal'),button=$('#gameExpand');
    overlay.classList.toggle('is-expanded',expanded);modal.classList.toggle('is-expanded',expanded);
    button.setAttribute('aria-pressed',String(expanded));
    button.setAttribute('aria-label',expanded?'Restore game preview size':'Expand game to full width');
    button.querySelector('b').textContent=expanded?'Restore':'Full width';
    button.querySelector('span').textContent=expanded?'↙':'⛶';
  }
  function closeGamePreview(){
    const overlay=$('#gameOverlay');
    if(currentUser&&!overlay.hidden)pauseGameStayTracking();
    const frame=$('#externalGameFrame');if(frame)frame.src='about:blank';
    $('#externalGameStage').hidden=true;$('#externalLaunchStage').hidden=true;
    overlay.hidden=true;setGamePreviewExpanded(false);updateGameStayCountdown();
    document.body.classList.remove('game-open');
    if(gamePreviewTrigger?.isConnected)gamePreviewTrigger.focus();
    gamePreviewTrigger=null;
  }
  function showGame(event){
    gamePreviewTrigger=event?.currentTarget||document.activeElement;
    const game=activeGame||{},url=safeGameExternalURL(game.gameUrl),codeUrl=iframeSourceFromEmbed(game.embedCode),launchUrl=codeUrl||url,embedUrl=gameEmbedURL(launchUrl),fallbackUrl=url||codeUrl;
    recordGamePlay(game);
    $('#gameModalTitle').textContent=game.name||'Game preview';
    $('#demoTitle').textContent=`${game.name||'Game'} — Preview`;
    if(embedUrl){
      const frame=$('#externalGameFrame'),stage=$('#externalGameStage');
      $('#demoStage').hidden=true;$('#externalLaunchStage').hidden=true;stage.hidden=false;
      frame.title=`${game.name||'External'} game`;
      frame.allow='autoplay *; fullscreen *; gamepad *; picture-in-picture *';
      frame.allowFullscreen=true;
      $('#externalFrameFallback').href=fallbackUrl;
      const sandbox=['allow-scripts','allow-forms','allow-pointer-lock','allow-popups','allow-popups-to-escape-sandbox','allow-presentation'];
      try{if(new URL(embedUrl).origin!==window.location.origin)sandbox.splice(1,0,'allow-same-origin');}catch{}
      frame.setAttribute('sandbox',sandbox.join(' '));
      setGamePreviewExpanded(false);$('#gameOverlay').hidden=false;document.body.classList.add('game-open');
      frame.src=embedUrl;
    }else{
      $('#externalGameStage').hidden=true;$('#externalLaunchStage').hidden=true;$('#demoStage').hidden=false;
      setGamePreviewExpanded(false);$('#gameOverlay').hidden=false;document.body.classList.add('game-open');
    }
    updateGameStayCountdown();
    if(currentUser)startGameStayTracking().then(()=>tickGameStayReward());else showToast('Sign in to earn 5 diamonds every minute.');
    if(window.gsap)gsap.fromTo('.game-modal',{scale:.92,opacity:0},{scale:1,opacity:1,duration:.25,ease:'power2.out'});
    $('#gameClose').focus({preventScroll:true});
  }
  $('#playGame').addEventListener('click',showGame);$('#playGameMain').addEventListener('click',showGame);
  $('#gameClose').addEventListener('click',closeGamePreview);
  $('#gameExpand').addEventListener('click',()=>setGamePreviewExpanded(!$('#gameModal').classList.contains('is-expanded')));
  $('#gameOverlay').addEventListener('click',event=>{if(event.target===event.currentTarget)closeGamePreview();});
  document.addEventListener('visibilitychange',syncGameStayVisibility);
  window.addEventListener('blur',pauseGameStayTracking);
  window.addEventListener('focus',()=>window.setTimeout(()=>{if(gameStayPageActive()&&gameStayPaused)resumeGameStayTracking();},0));
  window.addEventListener('pagehide',pauseGameStayTracking);
  window.addEventListener('pageshow',()=>window.setTimeout(syncGameStayVisibility,0));
  window.setInterval(()=>{updateGameStayCountdown();tickGameStayReward();},1000);
  $('#spinDemo').addEventListener('click',e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Spinning…';if(window.gsap)gsap.to('.demo-symbol',{rotation:720,duration:1.1,ease:'power2.inOut',onComplete:()=>{b.disabled=false;b.innerHTML='Spin <span>⟳</span>';showToast('Spin complete');}});else setTimeout(()=>{b.disabled=false;b.innerHTML='Spin <span>⟳</span>';showToast('Spin complete');},900);});
  $('#favoriteDetail').addEventListener('click',()=>{if(activeGame)toggleFavorite(activeGame.id);});
  $('#modalClose').addEventListener('click',()=>$('#modalBackdrop').hidden=true);$('#modalOkay').addEventListener('click',()=>$('#modalBackdrop').hidden=true);$('#modalBackdrop').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.hidden=true;});
  $('#profileEditButton').addEventListener('click',()=>$('#accountSettings').scrollIntoView({behavior:'smooth',block:'start'}));
  $('#showFindFriends').addEventListener('click',()=>openFriendDirectory());
  $('[data-open-friend-finder]').addEventListener('click',()=>openFriendDirectory());
  $('#backToMessagesFromFriends').addEventListener('click',()=>openMessages());
  $('#friendDirectorySearch').addEventListener('input',renderFriendDirectory);
  $('#messageConversationList').addEventListener('click',e=>{const item=e.target.closest('[data-message-peer]');if(item)openDirectMessage(item.dataset.messagePeer);});
  $('#friendDirectoryList').addEventListener('click',event=>{const item=event.target.closest('[data-directory-user]');if(!item)return;const user=directoryUsers().find(candidate=>candidate.id===item.dataset.directoryUser);if(!user||user.id===currentUser?.id)return;activeMessagePeerId=user.id;openMessages(true,user.id);$('#messageComposerText').focus({preventScroll:true});});
  $('#messageComposer').addEventListener('submit',sendPrivateMessage);
  $('#messageComposerText').addEventListener('input',updateOwnTypingStatus);
  $('#globalTypingOpen').addEventListener('click',()=>{const peerId=$('#globalTypingIndicator').dataset.peerId;if(peerId)openMessages(true,peerId);});
  document.addEventListener('click',e=>{const open=e.target.closest('[data-open-daily]');if(open&&currentUser){openDaily();return;}const card=e.target.closest('#dailyBoard .daily-card');if(card)pickDailyCard(card);if(e.target.closest('#backFromDaily'))goHome();});
  window.setInterval(()=>{if(!dailyView.hidden)updateDailyStatus();},1000);
  $('#messageThreadHeader').addEventListener('click',e=>{const b=e.target.closest('[data-block-peer]');if(b&&currentUser)toggleBlockPeer(b.dataset.blockPeer);});
  $('#accountSettingsForm').addEventListener('submit',saveAccountSettings);
  $('#showOnlineStatus').addEventListener('change',saveOnlineStatusPreference);
  $('#rankUpAnimations').addEventListener('change',saveRankAnimationsPreference);
  $('#profileRewardClose').addEventListener('click',closeProfileReward);
  $('#profileRewardContinue').addEventListener('click',closeProfileReward);
  $('#profileRewardBackdrop').addEventListener('click',event=>{if(event.target===event.currentTarget)closeProfileReward();});
  $('#authClose').addEventListener('click',closeAuthModal);
  $('#authBackdrop').addEventListener('click',e=>{if(e.target===e.currentTarget)closeAuthModal();});
  $('#authSignInTab').addEventListener('click',()=>setAuthMode('signin'));
  $('#authSignUpTab').addEventListener('click',()=>setAuthMode('signup'));
  $('#signInForm').addEventListener('submit',signIn);
  $('#signUpForm').addEventListener('submit',signUp);
  $('#logoutButton').addEventListener('click',()=>{if(currentUser)$('#logoutBackdrop').hidden=false;});
  $('#logoutCancel').addEventListener('click',()=>$('#logoutBackdrop').hidden=true);
  $('#logoutBackdrop').addEventListener('click',e=>{if(e.target===e.currentTarget)$('#logoutBackdrop').hidden=true;});
  $('#logoutConfirm').addEventListener('click',logoutUser);
  scheduleAuthPrompt();
  $('#leaderboardPagination').addEventListener('click',event=>{
    const button=event.target.closest('[data-leaderboard-page]');if(!button||button.disabled)return;
    const target=button.dataset.leaderboardPage;
    const page=target==='prev'?leaderboardPage-1:target==='next'?leaderboardPage+1:Number(target);
    if(!Number.isInteger(page))return;
    leaderboardPage=Math.max(1,Math.min(Math.max(1,Math.ceil(Math.min(leaderboardEntries().length,50)/10)),page));renderLeaderboard();
    $('#leaderboardRows').scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  $('#liveRankPagination').addEventListener('click',event=>{
    const button=event.target.closest('[data-live-rank-page]');if(!button||button.disabled)return;
    const target=button.dataset.liveRankPage;
    const page=target==='prev'?liveRankPage-1:target==='next'?liveRankPage+1:Number(target);
    if(!Number.isInteger(page))return;
    liveRankPage=Math.max(1,Math.min(Math.max(1,Math.ceil(Math.min(leaderboardEntries().length,50)/10)),page));
    renderBets();$('#betRows').scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  $('[data-profile-jump]').addEventListener('click',()=>$('#rankProgressPanel').scrollIntoView({behavior:'smooth',block:'center'}));
  $$('[data-scroll-to]').forEach(button=>button.addEventListener('click',()=>document.getElementById(button.dataset.scrollTo)?.scrollIntoView({behavior:'smooth',block:'start'})));
  $$('[data-diamond-pack]').forEach(button=>button.addEventListener('click',()=>openDiamondPackCheckout(button.dataset.diamondPack)));
  $('#viewDiamondPurchaseRecords')?.addEventListener('click',()=>currentUser?openTransferHistory():openAuthModal('signin'));
  $('#diamondPackForm')?.addEventListener('submit',submitDiamondPackRecord);
  $('#diamondPackClose')?.addEventListener('click',closeDiamondPackCheckout);
  $('#diamondPackBackdrop')?.addEventListener('click',event=>{if(event.target===event.currentTarget)closeDiamondPackCheckout();});
  $$('[data-open-daily-rewards]').forEach(button=>button.addEventListener('click',openDailyRewards));
  $$('[data-vip-room]').forEach(button=>button.addEventListener('click',()=>enterVipRoom(button.dataset.vipRoom)));
  $('#backToVipRooms').addEventListener('click',leaveVipRoomPage);
  $('#leaveVipRoom').addEventListener('click',leaveVipRoomPage);
  $('#sellDiamondsForm')?.addEventListener('submit',transferDiamonds);
  $('#viewAllAchievements')?.addEventListener('click',()=>openAchievements());
  $('#backToProfileFromAchievements')?.addEventListener('click',()=>openProfile());
  $('#viewAllTransactions')?.addEventListener('click',()=>openTransferHistory());
  $('#viewPaymentHistory')?.addEventListener('click',()=>openTransferHistory());
  $('#backToProfileFromTransactions')?.addEventListener('click',()=>transactionReturnView==='exchange'?openExchange():openProfile());
  $('#transactionPagination')?.addEventListener('click',event=>{
    const button=event.target.closest('[data-transfer-page]');if(!button||button.disabled)return;
    const page=Number(button.dataset.transferPage);if(!Number.isInteger(page))return;
    transactionPage=page;renderTransactionHistory();$('#mainContent').scrollTop=0;
  });
  $('#sellUsername')?.addEventListener('input',()=>{markSellUsername(false);if($('#sellDiamondsStatus')?.classList.contains('is-error'))transferStatus('',false);});
  $('#transferConfirmOk')?.addEventListener('click',performTransfer);
  $('#transferConfirmCancel')?.addEventListener('click',()=>{if(!$('#transferConfirmOk')?.disabled)closeTransferConfirm();});
  $('#transferConfirmBackdrop')?.addEventListener('click',e=>{if(e.target===e.currentTarget&&!$('#transferConfirmOk')?.disabled)closeTransferConfirm();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#transferConfirmBackdrop')&&!$('#transferConfirmBackdrop').hidden&&!$('#transferConfirmOk')?.disabled)closeTransferConfirm();});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#dailyRewardsBackdrop').hidden)closeDailyRewards();if(!$('#roomPurchaseBackdrop').hidden)closeRoomPurchaseDialog();});
  window.addEventListener('storage',event=>{
    if(!currentUser||!event.key)return;
    if(event.key.startsWith(`${GAME_STAY_KEY}:`)){renderLeaderboard();}
    if(event.key===walletKey(currentUser.id)){refreshWalletForUser();}
    if(event.key===`${CHALLENGE_STORAGE_KEY}:${currentUser.id}`){renderChallengeProfile();}
    if(event.key===`${TRANSFERS_KEY}:${currentUser.id}`){syncReceivedTransferCredits(currentUser.id);renderChallengeProfile();}
    if(event.key===levelNewsStorageKey(currentUser.id)){updateNewsBell();if(!newsView.hidden)renderLevelNews();}
    if(event.key===withdrawalRequestsStorageKey())renderWithdrawalStatus();
    if(event.key===`${TRANSFERS_KEY}:${currentUser.id}`){
      renderTransferHistory();renderTransactionHistory();
      const latest=loadTransfers(currentUser.id)[0];
      if(latest&&latest.type==='received'&&Date.now()-latest.at<5000)showToast(`You received ${formatCoins(latest.amount)} diamonds from @${latest.peer}`);
    }
  });
  $('#claimVipRoomBadge').addEventListener('click',claimVipRoomBadge);
  $('#buyVipRoomAccess').addEventListener('click',()=>openRoomPurchaseDialog(getVipRoomById(activeVipRoomId)));
  $('#roomPurchaseClose').addEventListener('click',closeRoomPurchaseDialog);
  $('#roomPurchaseCancel').addEventListener('click',closeRoomPurchaseDialog);
  $('#roomPurchaseConfirm').addEventListener('click',confirmRoomPurchase);
  $('#roomPurchaseBackdrop').addEventListener('click',event=>{if(event.target===event.currentTarget)closeRoomPurchaseDialog();});
  $('#dailyRewardsClose').addEventListener('click',closeDailyRewards);
  $('#dailyRewardsBackdrop').addEventListener('click',event=>{if(event.target===event.currentTarget)closeDailyRewards();});
  $('#dailyRewardsWeek').addEventListener('click',event=>{const button=event.target.closest('[data-claim-daily]');if(button&&!button.disabled)claimDailyReward(Number(button.dataset.claimDaily));});
  $('#backFromPublicPlayer').addEventListener('click',()=>openRank());
  $('#leaderboardGameViewPlayer').addEventListener('click',event=>{const userId=event.currentTarget.dataset.playerId;if(userId)openPublicPlayerProfile(userId);});
  $('#leaderboardRows').addEventListener('click',handleLeaderboardLinkClick);
  $('#betRows').addEventListener('click',handleLeaderboardLinkClick);
  $('#publicPlayerHistory').addEventListener('click',handleLeaderboardLinkClick);
  window.setInterval(()=>{if(!$('#dailyRewardsBackdrop').hidden)refreshDailyRewardStatus();},60000);
  $('#roomDepositForm').addEventListener('submit',e=>{e.preventDefault();startRoomDeposit();});
  $('#roomDepositAmount').addEventListener('input',updateRoomDepositEstimate);
  $('#withdrawRoomDeposit').addEventListener('click',withdrawRoomDeposit);
  processRoomProfitPayouts();
  window.setInterval(updateRoomDepositTimer,1000);
  $$('[data-vip-game]').forEach(button=>button.addEventListener('click',()=>showToast(`${button.dataset.vipGame} preview — game service not connected`)));
  $$('[data-support-topic]').forEach(button=>button.addEventListener('click',()=>{$('#supportTopic').value=button.dataset.supportTopic;$('#supportTopic').focus({preventScroll:true});$('#supportForm').scrollIntoView({behavior:'smooth',block:'center'});}));
  $('#chatForm').addEventListener('submit',sendGeneralChatMessage);
  $('#emojiButton').addEventListener('click',()=>{$('#chatInput').value+=' 🙂';$('#chatInput').focus();});
  $$('.top-link').forEach(btn=>btn.addEventListener('click',()=>{if(btn.dataset.nav==='Favorites')openFavorites();else if(btn.dataset.nav==='Games')goHome();}));
  $('#favoritesPrevious').addEventListener('click',()=>{favoritesPage=Math.max(1,favoritesPage-1);renderFavorites();$('#gamesResultsKicker').scrollIntoView({behavior:'smooth',block:'start'});});
  $('#favoritesNext').addEventListener('click',()=>{favoritesPage++;renderFavorites();$('#gamesResultsKicker').scrollIntoView({behavior:'smooth',block:'start'});});
  $('#mobileMenu').addEventListener('click',()=>{const on=$('#sidebar').classList.toggle('open');$('#mobileMenu').setAttribute('aria-expanded',String(on));});$('#closeMenu').addEventListener('click',()=>{$('#sidebar').classList.remove('open');$('#mobileMenu').setAttribute('aria-expanded','false');});
  document.addEventListener('click',e=>{if(window.innerWidth<=900&&!e.target.closest('#sidebar')&&!e.target.closest('#mobileMenu'))$('#sidebar').classList.remove('open');});
  $('#gameRatingStars')?.addEventListener('click',event=>{const button=event.target.closest('[data-rate-game]');if(button)submitGameRating(button.dataset.rateGame);});
  document.addEventListener('keydown',e=>{if(!$('#adBlockGate').hidden){if(e.key==='Tab'){e.preventDefault();$('#adBlockRetry').focus();}if(e.key==='Escape')e.preventDefault();return;}if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-favorite-game]')){e.preventDefault();e.stopPropagation();toggleFavorite(e.target.dataset.favoriteGame);return;}if(e.key==='Escape'){closeProfileReward();closeDiamondPackCheckout();$('#modalBackdrop').hidden=true;if(!$('#gameOverlay').hidden)closeGamePreview();$('#sidebar').classList.remove('open');workspace.classList.remove('chat-open');mobileChatToggle.setAttribute('aria-expanded','false');mobileChatToggle.classList.remove('active');}},true);
  // Hero cards enter softly; interactions remain fully usable when GSAP is unavailable.
  if(window.gsap&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){gsap.from('.promo-card',{opacity:0,y:14,duration:.55,stagger:.045,ease:'power2.out',delay:.12});gsap.from('.game-section',{opacity:0,y:10,duration:.45,stagger:.08,ease:'power2.out',delay:.25});}
  else if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion-fallback');}
})();
