const API_URL = "https://api.open-meteo.com/v1/forecast";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
let currentLocation = {name:"Lugela",country:"Moçambique",latitude:-16.42583,longitude:36.75221};
let useFahrenheit = false;
const $ = (id) => document.getElementById(id);
function weatherInfo(code){
const data={0:["☀️","Céu limpo"],1:["🌤️","Quase limpo"],2:["⛅","Parcialmente nublado"],3:["☁️","Nublado"],45:["🌫️","Nevoeiro"],48:["🌫️","Nevoeiro com geada"],51:["🌦️","Chuvisco fraco"],53:["🌦️","Chuvisco moderado"],55:["🌧️","Chuvisco intenso"],61:["🌧️","Chuva fraca"],63:["🌧️","Chuva moderada"],65:["🌧️","Chuva forte"],71:["🌨️","Neve fraca"],73:["🌨️","Neve moderada"],75:["❄️","Neve forte"],80:["🌦️","Aguaceiros fracos"],81:["🌧️","Aguaceiros moderados"],82:["⛈️","Aguaceiros fortes"],95:["⛈️","Trovoada"],96:["⛈️","Trovoada com granizo"],99:["⛈️","Trovoada forte"]};
return data[code]||["🌡️","Condição desconhecida"];}
function formatTemperature(v){if(v==null) return "--°";const t=useFahrenheit?(v*9/5)+32:v;return Math.round(t)+"°";}
function formatDate(d,o){if(!o) o={};return new Date(d).toLocaleDateString("pt-MZ",{timeZone:"UTC",weekday:o.weekday,day:o.day,month:o.month,year:o.year});}
function showError(m){if($("weatherDescription")) $("weatherDescription").textContent=m;}
function showLoading(){if($("weatherDescription")) $("weatherDescription").textContent="A carregar dados meteorológicos...";}
async function loadWeather(){
showLoading();
const params=new URLSearchParams({latitude:currentLocation.latitude,longitude:currentLocation.longitude,current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",hourly:"temperature_2m,weather_code,precipitation_probability",daily:"weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",timezone:"auto",forecast_days:"7"});
try{
const r=await fetch(API_URL+"?"+params);
if(!r.ok) throw new Error("Erro");
const data=await r.json();
displayWeather(data);
}catch(e){showError("Não foi possível carregar o tempo. Verifica a internet.");}
}
function displayWeather(data){
const c=data.current,daily=data.daily,hourly=data.hourly,info=weatherInfo(c.weather_code);
let fundo = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800";
let codeFundo = c.weather_code;
let isDia = c.is_day;
if(codeFundo>=51 && codeFundo<=67) fundo = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800";
else if(codeFundo>=95) fundo = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800";
else if(codeFundo>=80 && codeFundo<=82) fundo = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800";
else if(isDia===0) fundo = "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800";
else if(codeFundo===0) fundo = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800";
else if(codeFundo>=1 && codeFundo<=3) fundo = "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800";
else if(codeFundo===45 || codeFundo===48) fundo = "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800";
document.body.style.backgroundImage = "linear-gradient(rgba(0,0,0,0.15),rgba(0,0,0,0.15)),url('"+fundo+"')";
document.body.style.backgroundSize = "cover";
document.body.style.backgroundPosition = "center";
document.body.style.backgroundAttachment = "fixed";
let letraT = useFahrenheit ? "F" : "C";
if($("cityName")) $("cityName").textContent=currentLocation.name+(currentLocation.country?", "+currentLocation.country:"");
if($("currentDate")) $("currentDate").textContent=formatDate(c.time,{weekday:"long",day:"numeric",month:"long",year:"numeric"});
if($("weatherIcon")) $("weatherIcon").textContent=info[0];
if($("temperature")) $("temperature").textContent=formatTemperature(c.temperature_2m)+letraT;
if($("weatherDescription")) $("weatherDescription").textContent=info[1];
if($("feelsLike")) $("feelsLike").textContent="Sensação térmica: "+formatTemperature(c.apparent_temperature)+letraT;
if($("maxTemp")) $("maxTemp").textContent=formatTemperature(daily.temperature_2m_max[0])+letraT;
if($("minTemp")) $("minTemp").textContent=formatTemperature(daily.temperature_2m_min[0])+letraT;
if($("humidity")) $("humidity").textContent=Math.round(c.relative_humidity_2m)+"%";
if($("wind")) $("wind").textContent=Math.round(c.wind_speed_10m)+" km/h";
if($("rain")) $("rain").textContent=(daily.precipitation_probability_max[0]||0)+"%";
if($("uvIndex")) $("uvIndex").textContent=daily.uv_index_max[0];
if($("sunrise")) $("sunrise").textContent=daily.sunrise[0]?daily.sunrise[0].slice(11,16):"--:--";
if($("sunset")) $("sunset").textContent=daily.sunset[0]?daily.sunset[0].slice(11,16):"--:--";
if($("updateTime")) $("updateTime").textContent="Previsão atualizada: "+new Date().toLocaleTimeString("pt-MZ",{hour:"2-digit",minute:"2-digit"});
displayHourly(hourly,c.time);
displayDaily(daily);
displayAdvice(c,daily);
}
function displayHourly(hourly,ct){
let con=document.getElementById("hourlyForecast");
if(!con||!hourly) return;
con.innerHTML="";
let s=0;
for(let k=0;k<hourly.time.length;k++){if(hourly.time[k]>=ct){s=k;break;}}
for(let i=s;i<Math.min(s+12,hourly.time.length);i++){
let info=weatherInfo(hourly.weather_code[i]);
let item=document.createElement("div");
item.className="forecast-item";
let h=document.createElement("p");
h.textContent=hourly.time[i].slice(11,16);
let ic=document.createElement("span");
ic.textContent=info[0];
let tp=document.createElement("strong");
tp.textContent=formatTemperature(hourly.temperature_2m[i]);
let r=document.createElement("p");
r.textContent="Chuva: "+(hourly.precipitation_probability[i]||0)+"%";
item.appendChild(h);item.appendChild(ic);item.appendChild(tp);item.appendChild(r);
con.appendChild(item);
}
}
function displayDaily(daily){
let con=document.getElementById("dailyForecast");
if(!con) return;
con.innerHTML="";
for(let i=0;i<daily.time.length;i++){
let info=weatherInfo(daily.weather_code[i]);
let item=document.createElement("div");
item.className="forecast-item";
let d=document.createElement("p");
d.className="dia";
if(i===0){d.textContent="Hoje";}
else if(i===1){d.textContent="Amanhã";}
else{d.textContent=formatDate(daily.time[i],{weekday:"long"});}
let ic=document.createElement("span");
ic.className="icone";
ic.textContent=info[0];
let desc=document.createElement("p");
desc.className="desc";
desc.textContent=info[1];
let temp=document.createElement("strong");
temp.className="temp";
let letra = useFahrenheit ? "F" : "C";
temp.textContent=formatTemperature(daily.temperature_2m_max[i])+letra+" "+formatTemperature(daily.temperature_2m_min[i])+letra;
let r=document.createElement("p");
r.className="chuva";
r.textContent="☔ "+(daily.precipitation_probability_max[i]||0)+"%";
item.appendChild(d);item.appendChild(ic);item.appendChild(desc);item.appendChild(temp);item.appendChild(r);
con.appendChild(item);
}
}
function displayAdvice(c,daily){
let con=document.getElementById("weatherAdvice");
let usar=document.getElementById("oQueUsar");
let titulo=document.getElementById("usarTitulo");
if(!con) return;
let t=c.temperature_2m;
let rain=daily.precipitation_probability_max[0]||0;
let wind=c.wind_speed_10m;
let uv=daily.uv_index_max[0]||0;
let code=c.weather_code;
let advice=[];
let itens=[];
let tituloTexto="";
if(code>=51||rain>=50){
tituloTexto="🌧️ ESTÁ A CHOVER!";
itens=[{icon:"☂️",nome:"Guarda-chuva"},{icon:"🧥",nome:"Capa de chuva"},{icon:"👢",nome:"Botas de borracha"},{icon:"👖",nome:"Calças compridas"},{icon:"🎒",nome:"Mochila"},{icon:"🧢",nome:"Chapéu"}];
advice.push("🌧️ Há possibilidade de chuva. Leva um guarda-chuva.");
}
else if(code===0&&t>=28){
tituloTexto="☀️ ESTÁ A FAZER SOL!";
itens=[{icon:"🧢",nome:"Chapéu"},{icon:"🕶️",nome:"Óculos de sol"},{icon:"🧴",nome:"Protetor solar"},{icon:"👕",nome:"Camiseta leve"},{icon:"🩳",nome:"Calções"},{icon:"🩴",nome:"Chinelos"}];
advice.push("☀️ Está a fazer sol! Usa chapéu e protetor solar.");
}
else if(t<=18){
tituloTexto="🧥 ESTÁ FRIO!";
itens=[{icon:"🧥",nome:"Casaco grosso"},{icon:"🧣",nome:"Cachecol"},{icon:"🧤",nome:"Luvas"},{icon:"👖",nome:"Calças compridas"},{icon:"🥾",nome:"Botas fechadas"},{icon:"🧢",nome:"Gorro"}];
advice.push("🧥 Está frio. Leva roupa quente.");
}
else{
tituloTexto="⛅ ESTÁ NUBLADO!";
itens=[{icon:"👕",nome:"Roupa confortável"},{icon:"👟",nome:"Ténis"},{icon:"🎒",nome:"Mochila"},{icon:"☂️",nome:"Guarda-chuva"}];
advice.push("👕 Tempo ameno. Usa roupa confortável.");
}
if(t>=32) advice.push("☀️ Está quente. Procura sombra e bebe água.");
if(wind>=30) advice.push("💨 Vento forte. Tem cuidado.");
if(uv>=6) advice.push("🧴 UV elevado. Usa proteção solar.");
con.textContent=advice.join(" ");
if(titulo) titulo.textContent=tituloTexto;
if(usar){
usar.innerHTML="";
for(let k=0;k<itens.length;k++){
let div=document.createElement("div");
div.className="usar-item";
let sp=document.createElement("span");
sp.textContent=itens[k].icon;
let pp=document.createElement("p");
pp.textContent=itens[k].nome;
div.appendChild(sp);div.appendChild(pp);
usar.appendChild(div);
}
}
}
async function searchCity(city){
if(!city||!city.trim()){alert("Escreve o nome de uma cidade.");return;}
showLoading();
try{
const p=new URLSearchParams({name:city.trim(),count:"1",language:"pt",format:"json"});
const r=await fetch(GEO_URL+"?"+p);
const res=await r.json();
if(!res.results||!res.results.length){showError("Cidade não encontrada.");return;}
const pl=res.results[0];
currentLocation={name:pl.name,country:pl.country||"",latitude:pl.latitude,longitude:pl.longitude};
await loadWeather();
}catch(e){showError("Não foi possível buscar essa cidade.");}
}
function useLugela(){currentLocation={name:"Lugela",country:"Moçambique",latitude:-16.42583,longitude:36.75221};loadWeather();}
function useMyLocation(){
if(!navigator.geolocation){alert("O teu navegador não suporta localização.");return;}
navigator.geolocation.getCurrentPosition(async function(pos){currentLocation={name:"Minha localização",country:"",latitude:pos.coords.latitude,longitude:pos.coords.longitude};await loadWeather();},function(){alert("Não foi possível obter a localização.");},{enableHighAccuracy:true,timeout:15000});
}
function toggleTemperatureUnit(){useFahrenheit=!useFahrenheit;if($("unitBtn")) $("unitBtn").textContent=useFahrenheit?"°F":"°C";loadWeather();}
document.addEventListener("DOMContentLoaded",function(){
if($("searchBtn")) $("searchBtn").addEventListener("click",function(){searchCity($("cityInput").value||"");});
if($("cityInput")) $("cityInput").addEventListener("keydown",function(e){if(e.key==="Enter") searchCity($("cityInput").value);});
if($("lugelaBtn")) $("lugelaBtn").addEventListener("click",useLugela);
if($("locationBtn")) $("locationBtn").addEventListener("click",useMyLocation);
if($("unitBtn")) $("unitBtn").addEventListener("click",toggleTemperatureUnit);
loadWeather();
});
