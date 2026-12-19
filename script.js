const $ = id => document.getElementById(id);
const gcd = (a,b) => { a=Math.abs(a); b=Math.abs(b); while(b)[a,b]=[b,a%b]; return a; };

function phi(n){
  let count=0;
  for(let i=1;i<=n;i++) if(gcd(i,n)===1) count++;
  return count;
}
function primeFactors(n){
  const f=[];
  for(let p=2;p*p<=n;p++){
    while(n%p===0){f.push(p);n/=p;}
  }
  if(n>1)f.push(n);
  return f;
}
function isPrime(n){
  if(n<2)return false;
  for(let i=2;i*i<=n;i++)if(n%i===0)return false;
  return true;
}
function modPow(base,exp,mod){
  let result=1n,b=BigInt(base)%BigInt(mod),e=BigInt(exp),m=BigInt(mod);
  while(e>0n){
    if(e%2n===1n)result=result*b%m;
    b=b*b%m;e/=2n;
  }
  return result.toString();
}
function validInt(id,min,max){
  const v=Number($(id).value);
  if(!Number.isSafeInteger(v)||v<min||v>max){
    alert(`Please enter a whole number between ${min} and ${max}.`);
    return null;
  }
  return v;
}

// NAVIGATION
function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
  $(id)?.classList.add('active');
  $('pageTitle').textContent=document.querySelector(`[data-page="${id}"]`)?.textContent.trim()||id;
  if(id==='graphs')drawGraphs();
  if(id==='totient')drawTotientChart();
}
document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));

// EULER THEOREM SOLVER
$('verifyBtn').addEventListener('click',()=>{
  const a=validInt('eA',1,1000000),n=validInt('eN',2,500);
  if(a===null||n===null)return;
  const g=gcd(a,n),p=phi(n);
  if(g!==1){
    $('theoremResult').innerHTML=`<b>⚠ The theorem condition is not satisfied.</b><br>Step 1: gcd(${a}, ${n}) = ${g}<br>Step 2: The numbers are not co-prime.<br>Euler's Theorem cannot be applied to these values.`;
    return;
  }
  const remainder=modPow(a,p,n);
  $('theoremResult').innerHTML=`<b>✓ Theorem verified!</b><br>
  Step 1: gcd(${a}, ${n}) = 1<br>
  Step 2: φ(${n}) = ${p}<br>
  Step 3: Calculate ${a}<sup>${p}</sup> modulo ${n}.<br>
  Step 4: Remainder = ${remainder}<br>
  <b>${a}<sup>${p}</sup> ≡ 1 (mod ${n})</b>`;
});

// TOTIENT
let totientChart;
function drawTotientChart(){
  const labels=Array.from({length:15},(_,i)=>i+1);
  const values=labels.map(phi);
  if(totientChart)totientChart.destroy();
  totientChart=new Chart($('totientChart'),{
    type:'bar',
    data:{labels,datasets:[{label:'φ(n)',data:values,backgroundColor:'#65dce9',borderRadius:5}]},
    options:{responsive:true,plugins:{legend:{labels:{color:'#dceeff'}}},
      scales:{x:{ticks:{color:'#a9c4df'},grid:{color:'#ffffff12'}},
      y:{beginAtZero:true,ticks:{color:'#a9c4df'},grid:{color:'#ffffff12'}}}}
  });
}
$('phiBtn').addEventListener('click',()=>{
  const n=validInt('phiN',1,500);if(n===null)return;
  const nums=[];
  for(let i=1;i<=n;i++)if(gcd(i,n)===1)nums.push(i);
  $('phiResult').innerHTML=`<b>φ(${n}) = ${nums.length}</b><br>Numbers co-prime to ${n}:<br>${nums.join(', ')}`;
  drawTotientChart();
});

// COPRIME
$('coBtn').addEventListener('click',()=>{
  const a=validInt('coA',1,100000000),b=validInt('coB',1,100000000);
  if(a===null||b===null)return;
  const g=gcd(a,b);
  $('coResult').innerHTML=`gcd(${a}, ${b}) = <b>${g}</b><br>${g===1?'✓ These numbers are co-prime.':'✕ These numbers are not co-prime.'}`;
});

// PRIME FACTORIZATION
$('primeBtn').addEventListener('click',()=>{
  const n=validInt('primeN',2,1000000);if(n===null)return;
  const f=primeFactors(n);
  $('primeResult').innerHTML=`<b>${n} = ${f.join(' × ')}</b><br>${isPrime(n)?'This is a prime number.':'Prime factors identified successfully.'}`;
  $('factorVisual').innerHTML=f.map(x=>`<span class="factor-chip">${x}</span>`).join('');
});

// MODULAR POWER
$('modBtn').addEventListener('click',()=>{
  const a=validInt('modA',0,1000000000),k=validInt('modK',0,100000),n=validInt('modN',1,1000000000);
  if(a===null||k===null||n===null)return;
  $('modResult').innerHTML=`<b>${a}<sup>${k}</sup> mod ${n} = ${modPow(a,k,n)}</b><br>The remainder is ${modPow(a,k,n)}.`;
});

// MODULAR INVERSE
function inverse(a,n){
  let [t,newT]=[0,1],[r,newR]=[n,((a%n)+n)%n];
  while(newR!==0){
    const q=Math.floor(r/newR);
    [t,newT]=[newT,t-q*newT];
    [r,newR]=[newR,r-q*newR];
  }
  if(r!==1)return null;
  return ((t%n)+n)%n;
}
$('invBtn').addEventListener('click',()=>{
  const a=validInt('invA',0,1000000),n=validInt('invN',2,1000000);
  if(a===null||n===null)return;
  const x=inverse(a,n);
  $('invResult').innerHTML=x===null
    ? `No modular inverse exists because gcd(${a}, ${n}) ≠ 1.`
    : `✓ Modular inverse = <b>${x}</b><br>Verification: ${a} × ${x} mod ${n} = ${(a*x)%n}.`;
});

// FIVE GRAPHS
let graphInstances=[];
function makeGraph(id,type,labels,datasets){
  const canvas=$(id);if(!canvas)return;
  const old=Chart.getChart(canvas);if(old)old.destroy();
  const chart=new Chart(canvas,{
    type,
    data:{labels,datasets:datasets.map((d,i)=>({
      ...d,
      borderColor:['#65e4ed','#bd9aff','#ffca80'][i%3],
      backgroundColor:type==='bar'?'#65e4ed99':'#65e4ed20',
      borderWidth:2,
      pointRadius:2,
      tension:.25
    }))},
    options:{
      responsive:true,
      plugins:{legend:{labels:{color:'#dcecff'}}},
      scales:{
        x:{ticks:{color:'#a5bdd5'},grid:{color:'#ffffff12'}},
        y:{beginAtZero:true,ticks:{color:'#a5bdd5'},grid:{color:'#ffffff12'}}
      }
    }
  });
  graphInstances.push(chart);
}
function drawGraphs(){
  const nums=Array.from({length:20},(_,i)=>i+1);
  makeGraph('gTotient','line',nums,[{label:'φ(n)',data:nums.map(phi)}]);
  makeGraph('gPrime','bar',nums,[{label:'Prime = 1, Composite = 0',data:nums.map(n=>isPrime(n)?1:0)}]);
  makeGraph('gRemainder','line',nums,[{label:'3ⁿ mod 10',data:nums.map(n=>Number(modPow(3,n,10)))}]);
  makeGraph('gGcd','bar',nums,[{label:'gcd(n, 12)',data:nums.map(n=>gcd(n,12))}]);
  makeGraph('gPower','line',nums,[{label:'2ⁿ mod 17',data:nums.map(n=>Number(modPow(2,n,17)))}]);
}

// PRIME GALAXY
$('galaxyGrid').innerHTML=Array.from({length:100},(_,i)=>{
  const n=i+1;
  return `<span class="${isPrime(n)?'prime':''}" title="${isPrime(n)?'Prime':'Not prime'}">${n}</span>`;
}).join('');

// FORMULA FLIP CARDS
document.querySelectorAll('.flip-card').forEach(card=>{
  card.addEventListener('click',()=>card.classList.toggle('flipped'));
});

// DAILY QUIZ
const questions=[
  {q:"What is the condition for Euler's Theorem?",a:["gcd(a,n) = 1","a = n","n = 0","a is always prime"],c:0,why:"The two numbers must be co-prime."},
  {q:"What is φ(10)?",a:["10","5","4","2"],c:2,why:"The co-prime numbers are 1, 3, 7 and 9."},
  {q:"Which is a prime number?",a:["9","15","17","21"],c:2,why:"17 has exactly two positive divisors: 1 and 17."},
  {q:"What is gcd(8,15)?",a:["8","15","2","1"],c:3,why:"8 and 15 have no common divisor other than 1."},
  {q:"What is 3⁴ mod 10?",a:["1","3","7","9"],c:0,why:"3⁴ = 81, and 81 divided by 10 leaves remainder 1."}
];
let qi=0,score=0,answered=false;
function renderQuestion(){
  const q=questions[qi];answered=false;
  $('questionCount').textContent=`QUESTION ${qi+1} / ${questions.length}`;
  $('quizScore').textContent=`Score: ${score}`;
  $('quizProgress').style.width=`${qi/questions.length*100}%`;
  $('questionText').textContent=q.q;
  $('quizFeedback').textContent='';
  $('nextQuestion').disabled=true;
  $('nextQuestion').textContent=qi===questions.length-1?'Finish Challenge':'Next Question →';
  $('answers').innerHTML=q.a.map((v,i)=>`<button class="answer-btn" data-answer="${i}">${String.fromCharCode(65+i)}. ${v}</button>`).join('');
  document.querySelectorAll('.answer-btn').forEach(btn=>btn.addEventListener('click',()=>{
    if(answered)return;answered=true;
    const chosen=Number(btn.dataset.answer);
    if(chosen===q.c){score++;btn.classList.add('correct');$('quizFeedback').textContent='✓ Correct! '+q.why;}
    else{btn.classList.add('wrong');$('quizFeedback').textContent='Not quite. '+q.why;document.querySelectorAll('.answer-btn')[q.c].classList.add('correct');}
    document.querySelectorAll('.answer-btn').forEach(b=>b.disabled=true);
    $('nextQuestion').disabled=false;
    $('quizScore').textContent=`Score: ${score}`;
  }));
}
$('nextQuestion').addEventListener('click',()=>{
  if(!answered)return;
  qi++;
  if(qi>=questions.length){
    const percent=Math.round(score/questions.length*100);
    localStorage.setItem('eulerProgress',String(Math.max(Number(localStorage.getItem('eulerProgress')||0),percent)));
    updateProgress();
    $('questionText').textContent=`Challenge completed! You scored ${score} / ${questions.length}.`;
    $('answers').innerHTML=`<div class="result-box">Your result: ${percent}% · ${score>=4?'Excellent work!':'Keep practising and try again!'}</div>`;
    $('quizFeedback').textContent='Your learning progress has been updated.';
    $('questionCount').textContent='COMPLETED';
    $('quizProgress').style.width='100%';
    $('nextQuestion').textContent='Try Again';
    $('nextQuestion').disabled=false;
    $('nextQuestion').onclick=()=>{qi=0;score=0;$('nextQuestion').onclick=null;renderQuestion();};
  }else renderQuestion();
});
renderQuestion();

// LEARNING PROGRESS
function updateProgress(){
  const p=Number(localStorage.getItem('eulerProgress')||0);
  $('progressText').textContent=`${p}% completed`;
  $('progressBar').style.width=p+'%';
}
updateProgress();

// SIMPLE TOPIC-BASED LEARNING ASSISTANT
$('askBtn').addEventListener('click',()=>{
  const q=$('askInput').value.trim().toLowerCase();
  let answer='Try asking about Euler theorem, totient, co-prime numbers, modular arithmetic, prime numbers or modular inverse.';
  if(!q){$('assistantReply').textContent='Please type a question first.';return;}
  if(q.includes('euler')||q.includes('theorem')){
    answer="Euler's Theorem states that a^φ(n) ≡ 1 (mod n), provided gcd(a,n)=1. Example: 3⁴ mod 10 = 1.";
  }else if(q.includes('totient')||q.includes('phi')||q.includes('φ')){
    answer="Euler's Totient Function φ(n) counts the positive integers from 1 to n that are co-prime to n. Example: φ(10)=4 because 1, 3, 7 and 9 are co-prime to 10.";
  }else if(q.includes('coprime')||q.includes('co-prime')||q.includes('gcd')){
    answer="Two numbers are co-prime if their greatest common divisor (GCD) is 1. Example: gcd(8,15)=1.";
  }else if(q.includes('prime')){
    answer="A prime number is an integer greater than 1 with exactly two positive divisors: 1 and itself. Examples: 2, 3, 5, 7, 11.";
  }else if(q.includes('modular')||q.includes('remainder')){
    answer="Modular arithmetic works with remainders. Example: 17 mod 5 = 2 because 17 divided by 5 leaves remainder 2.";
  }else if(q.includes('inverse')){
    answer="A modular inverse x satisfies a×x ≡ 1 (mod n). It exists when gcd(a,n)=1. Example: inverse of 3 modulo 11 is 4.";
  }
  $('assistantReply').textContent=answer;
});
$('askInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('askBtn').click();});

// THEME CUSTOMIZER: click cycles dark, light, neon
let themeIndex=0;
const themes=['','light','neon'];
$('themeBtn').addEventListener('click',()=>{
  themeIndex=(themeIndex+1)%themes.length;
  document.body.classList.remove('light','neon');
  if(themes[themeIndex])document.body.classList.add(themes[themeIndex]);
  $('themeBtn').textContent=['◐ Dark Theme','☀ Light Theme','✦ Neon Theme'][themeIndex];
});

// SOUND BUTTON: simple interface toggle, no audio playback
let soundOn=false;
$('soundBtn').addEventListener('click',()=>{
  soundOn=!soundOn;
  $('soundBtn').textContent=soundOn?'♫ Sound: On':'♫ Sound: Off';
});

// CERTIFICATE
$('studentName').addEventListener('input',()=>{
  $('certName').textContent=$('studentName').value.trim()||'Your Name';
});
$('certDate').textContent=new Date().toLocaleDateString();
$('printCert').addEventListener('click',()=>{
  if(!$('studentName').value.trim()){
    alert('Please enter your name first.');
    $('studentName').focus();
    return;
  }
  window.print();
});

// Start with theorem example
showPage('home');