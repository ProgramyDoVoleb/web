/* eslint-disable no-extend-native */

import { cdn } from '@/stores/core';

Array.prototype.move = function (from, to) {
  this.splice(to, 0, this.splice(from, 1)[0]);
};

String.prototype.replaceAll = function (search, replacement) {
  var target = this;
  return target.split(search).join(replacement);
};

String.prototype.hashCode = function () {
  var hash = 0;
  if (this.length === 0) {
    return hash;
  }
  for (var i = 0; i < this.length; i++) {
    var char = this.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
}

export function sortByPorCislo (list, key) {

  // console.log(key);

  list.sort((a, b) => (a[key || 'PORCISLO'] || 1000) - (b[key || 'PORCISLO'] || 1000));

  return list;
}

export function sortBy (list, key, fallback, isString, desc) {

  var arr = [];
  list.forEach(x => arr.push(x));

  if (isString) {
    arr.sort((a, b) => ((desc ? b : a)[key] || fallback).localeCompare(((desc ? a : b)[key] || fallback), 'cs'));
  } else {
    arr.sort((a, b) => ((desc ? b : a)[key] || fallback) - ((desc ? a : b)[key] || fallback));
  }

  return arr;
}

export function sortEvents (list, delistPassed) {

  var arr = [];
  var today = new Date().toISOString().split('T')[0];
  var time = new Date().toISOString().split('T')[1].split('.')[0];

  // console.log(today, time);

  list.forEach(x => {
    if (!delistPassed) {
      arr.push(x)
    } else {
      var dates = JSON.parse(x.label);

      // console.log(dates);

      if (dates[0] < today) {
        // delist
      } else if (dates[0] === today) {

        var test = false;

        // console.log(dates, time);

        if (!dates[1] && !dates[3]) {
          // console.log('whole day event')
          test = true;
        }
        if (dates[2] && dates[2] > today) {
          // console.log('multiple days')
          test = true;
        }
        if (dates[1] && !dates[2] && !dates[3] && dates[1] > time) {
          test = true;
          // console.log('not started yet', dates[1], time)
        }
        if (dates[1] && !dates[2] && dates[3] && dates[3] > time) {
          test = true;
          // console.log('not finished yet', dates[1], time)
        }

        if (test) {
          arr.push(x);
        }
      } else {
        arr.push(x)
      }
    }
  });

  arr.sort((a, b) => JSON.parse(a.label)[0].localeCompare(JSON.parse(b.label)[0], 'cs'));

  return arr;
}

export function firstOfUnique (list, key) {
  var u = unique(list, key);
  var arr = [];

  // console.log(u, list);

  u.forEach(x => arr.push(list.find(y => y[key] === x)));

  // console.log(arr);

  return arr;
}

export function con(item, key, def, index, whole, column) {
  return item ? (item[key] && item[key][index || 0] ? (whole ? item[key][index || 0] : item[key][index || 0][column || 'value']) : (def || null)) : null
}

export function clear(value, fallback) {
  return value && value.length > 0 ? value.split('"').join('”').split("'").join("’").split('\\').join('') : (fallback || null)
}

export function protocol(string) {
  let url;

  try {
    url = new URL(string);
  } catch (_) {
    return false;
  }

  return url.protocol === "http:" || url.protocol === "https:";
}

export function join (arr, comma, joiner) {
  var s = "";

  if (!comma) comma = ',';
  if (!joiner) joiner = 'a';

  if (arr.length < 2) s = arr.join("");
  if (arr.length === 2) s = arr[0] + ' ' + joiner + ' ' + arr[1];
  if (arr.length > 2) {
    s = arr[0];
    for (var i = 1; i < arr.length - 1; i++) {
      s = s + comma + ' ' + arr[i];
    }
    s = s + ' ' + joiner + ' ' + arr[arr.length - 1];
  }

  return s;
}

export function date (input, generic) {
  if (generic && generic === 4) {
    return (new Date(input.split(' ')[0]).toLocaleString('cs-CZ', {month: "numeric", year: "numeric", day: "numeric"})).split(' ').join(' ');
  } else if (generic && generic === 3) {
    return new Date(input.split(' ')[0]).toLocaleString('cs-CZ', {month: "long", year: "numeric", day: "numeric"});
  } else if (generic && generic === 1) {
    return new Date(input.split(' ')[0]).toLocaleString('cs-CZ', {month: "long", year: "numeric"});
  } else if (generic && generic === 2) {
    return (new Date(input.split(' ')[0]).toLocaleString('cs-CZ', {month: "numeric", day: "numeric"})).split(' ').join(' ');
  } else if (typeof input === 'string' && Number(input.split('-')[0]) != new Date().getFullYear()) {
    return new Date(input.split(' ')[0]).toLocaleString('cs-CZ', {month: "long", year: "numeric", day: "numeric"});
  } else {
    return new Date(input.split(' ')[0]).toLocaleString('cs-CZ', {month: "long", day: "numeric"});
  }
}

export function domain (url, full) {

  url = url.replace('https://', '');
  url = url.replace('http://', '');
  url = url.replace('www.', '');

  if (url.charAt(url.length - 1) === '/') url = url.slice(0, -1); // '12345.0'

  if (!full) url = url.split('/')[0];

  return url;
}

export function truncate (str, count, chars) {

  if (!str) return undefined;

  var limit = count || 20;
  var words = str.split(chars ? '' : ' ');
  var add = words.length > limit ? '...' : '';

  return words.splice(0, limit).join(chars ? '' : ' ') + add;
}

export function number (num, digits, plus) {
  var n = ((digits ? round(num, digits) : num) || 0).toLocaleString('cs-CZ', { minimumFractionDigits: digits || 0}).split(' ').join(' ');

  if (plus && num > 0) n = "+" + n;

  return n;
}

export function url (url) {
  var newURL = url;

  newURL = newURL.toLowerCase();
  newURL = newURL.replaceAll('.', '');
  newURL = newURL.replaceAll(',', '');
  newURL = newURL.replaceAll(';', '');
  newURL = newURL.replaceAll('?', '');
  newURL = newURL.replaceAll('!', '');
  newURL = newURL.replaceAll('(', '');
  newURL = newURL.replaceAll(')', '');
  newURL = newURL.replaceAll('á', 'a');
  newURL = newURL.replaceAll('č', 'c');
  newURL = newURL.replaceAll('ď', 'd');
  newURL = newURL.replaceAll('é', 'e');
  newURL = newURL.replaceAll('ě', 'e');
  newURL = newURL.replaceAll('í', 'i');
  newURL = newURL.replaceAll('ľ', 'l');
  newURL = newURL.replaceAll('ň', 'n');
  newURL = newURL.replaceAll('ó', 'o');
  newURL = newURL.replaceAll('ř', 'r');
  newURL = newURL.replaceAll('š', 's');
  newURL = newURL.replaceAll('ť', 't');
  newURL = newURL.replaceAll('ú', 'u');
  newURL = newURL.replaceAll('ů', 'u');
  newURL = newURL.replaceAll('ý', 'y');
  newURL = newURL.replaceAll('ž', 'z');
  newURL = newURL.replaceAll(' ', '-');
  newURL = newURL.replaceAll('–', '-');
  newURL = newURL.replaceAll('—', '-');
  newURL = newURL.replaceAll('·', '-');
  newURL = newURL.replaceAll("'", '-');
  newURL = newURL.replaceAll('"', '-');
  newURL = newURL.replaceAll('“', '');
  newURL = newURL.replaceAll('”', '');
  newURL = newURL.replaceAll("+", '');
  newURL = newURL.replaceAll(':', '');
  newURL = newURL.replaceAll('/', '');
  newURL = newURL.replaceAll('#', '');

  var c = [];

  newURL.split('').forEach(x => {
    if ([780, 769, 778, 770, 776].indexOf(x.charCodeAt(0)) === -1) {
      c.push(x);
    }
  });

  var s = c.join('');

  return s;
}

export function indicator (a, b, c) {
  var s = c || 'dimm';

  if (a > b) s = 'green';
  if (a < b) s = 'red';

  return s;
}

export function color (name) {
  var num = String(name || 'custom').hashCode();

  num >>>= 0;
  var b = num & 0xFF;
  var g = (num & 0xFF00) >>> 8;
  var r = (num & 0xFF0000) >>> 16;

  return 'rgb(' + [r, g, b].join(',') + ')';
}

export function gradient (arr) {
  var clr = [];

  var ind = arr.indexOf('rgb(249,89,231)');

  if (ind > -1) {
    var arr2 = ['rgb(249,89,231)'];
    arr.splice(ind, 1);
    arr.forEach(x => arr2.push(x));
    arr = arr2;
  }

  arr.forEach((a, i) => {
    clr.push(a + ' ' + i / (arr.length - 1) * 100 + '%');
  });

  var css = 'linear-gradient(20deg, ' + clr.join(', ') + ')';

  return css;
}

export function type (link) {
  if (link.split('facebook.com').length > 1) return 'fb';
  if (link.split('twitter.com').length > 1) return 'tw';
  if (link.split('x.com').length > 1) return 'tw';
  if (link.split('instagram.com').length > 1) return 'ig';
  if (link.split('threads.net').length > 1) return 'threads';
  if (link.split('threads.com').length > 1) return 'threads';
  if (link.split('wikipedia').length > 1) return 'wiki';
  if (link.split('linkedin').length > 1) return 'linkedin';
  if (link.split('t.me').length > 1) return 'telegram';
  if (link.split('tiktok').length > 1) return 'tiktok';
  if (link.split('mastodon').length > 1) return 'mastodon';
  if (link.split('youtube').length > 1) return 'yt';
  if (link.split('youtu').length > 1) return 'yt';
  // if (link.split('hlidac').length > 1) return 'hlidac-statu';
  // if (link.split('demagog').length > 1) return 'demagog';
  return 'link';
}

export function round (value, digits) {
  var pow = Math.pow(10, digits || 2);
  return Math.round(value * pow) / pow;
}

export function pct (value, base, digits) {
  return round(100 * value / base, digits || 2);
}

export function reverse (arr) {
  return arr.reverse();
}

export function slide (hash, el, center, useDocument) {
  console.log(hash, el);
  (useDocument ? document : (el || this.$el)).querySelector("[name=" + hash + "]").scrollIntoView({behavior: "smooth", block: center ? "center" : "start"});
}

export function lang (_value, _end) {
  var s;

  var end = ['', '', '', ''];

  if (!_value) _value = 0;

  if (_end && _end.sort) {
    _end.forEach((x, i) => end[i] = x);
  }

  if (_value === 0) s = end[0];
  if (_value === 1) s = end[1];
  if (_value > 1 && _value < 5) s = end[2];
  if (_value > 4) s = end[3];

  return s.split('%%').join(number(_value));
}

export function unique (_list, _key) {
  return [...new Set(_list.map(x => x[_key]))];
}

export function isValidURL (_url) {
  try { 
    return Boolean(new URL(_url)); 
  }
  catch(e){ 
    return false; 
  }
}

export function untag (html) {
  var div = document.createElement("div");
      div.innerHTML = html;
  
      return div.textContent || div.innerText || "";
}

export function isWoman (person, ending, endingMan) {
  var woman = false;

  if (person.PRIJMENI[person.PRIJMENI.length - 1] === 'á') woman = true;
  if (person.JMENO[person.JMENO.length - 1] === 'a') woman = true;
  if (person.JMENO[person.JMENO.length - 1] === 'e') woman = true;
  if (person.$data && person.$data.mfo && person.$data.mfo[0].value === 1) woman = false;
  if (person.$data && person.$data.mfo && person.$data.mfo[0].value === 2) woman = true;

  if (ending) {
    if (woman) return ending;
    if (!woman) return endingMan || '';
  }

  return woman;
}

export function isURL (url) {
    try { 
      return Boolean(new URL(url)); 
    }
    catch(e){ 
      return false; 
    }
}

export function userInput (content) {
    return content ? content.split('"').join('”').split("'").join("'").split("\n").join("<br>").split(' ').join('&nbsp;') : content;
}

export function shuffle(array) {
  let currentIndex = array.length;

  var arr = [];
  array.forEach(x => arr.push(x));

  // While there remain elements to shuffle...
  while (currentIndex != 0) {

    // Pick a remaining element...
    let randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [arr[currentIndex], arr[randomIndex]] = [
      arr[randomIndex], arr[currentIndex]];
  }

  return arr;
}

export function toggleItem (item, list) {
  var found = list.findIndex(x => x === item);

  if (found > -1) {
    list.splice(found, 1);
  } else {
    list.push(item);
  }
}

export function czechify (txt) {

			var subs = ['A','I','K','Ke','N','Na','O','Po','S','U','V','Ve','Z','Ze'];

			subs.forEach(sub => {
				txt = txt.split(' ' + sub + ' ').join(' ' + sub + ' ');
				txt = txt.split(' ' + sub.toLowerCase() + ' ').join(' ' + sub.toLowerCase() + ' ');
				txt = txt.split(' ' + sub + ' ').join(' ' + sub + ' ');
				txt = txt.split(' ' + sub.toLowerCase() + ' ').join(' ' + sub.toLowerCase() + ' ');
			});

			return txt;
		}



export function colorByItem (item, data, _key, _flat) {

  var keys = typeof _key === 'object' && _key != null ? _key : (_key || 'VSTRANA').split(',');
  var key = keys[0];

  if (item) {

      var res = item.$data ? con(item.$data, 'color') : null;
      var s = data.cis.strany.find(x => x.VSTRANA === item[key]);
  
      if (!res && s && con(s.$data, 'color')) {
          res = con(s.$data, 'color');
      }
  
      if (!res && s && s.$coalition) {
          var arr = [];
  
          s.$coalition.forEach(member => {
              arr.push(con(member.$data, 'color', color(member.NAZEV)))
          });
  
          res = gradient(arr);

          if (_flat && s.$coalition[0].VSTRANA != 80) {
              res = con(s.$coalition[0].$data, 'color', color(s.$coalition[0].NAZEV));
          } else if (_flat) {
            res = con(s.$coalition[1].$data, 'color', color(s.$coalition[1].NAZEV));
          }
      }
  
      if (!res && s && s.VSTRANA != 99 && s.VSTRANA != 90 && s.VSTRANA != 80) {
          res = con(s.$data, 'color', color(s.NAZEV));
      }
  
      if (!res && item.NAZEV) {
          res = color(item.NAZEV);
      }
  }

  res = res || (keys.length > 1 ? colorByItem(item, data, keys.splice(1,5)) : 'var(--greyish)');

  res = res ? res.split('rgb(249,89,231)').join('#f959e722').split('rgb(249, 89, 231)').join('#f959e722') : res;

  if (res.length === 4 && res[0] === '#') {
    res = '#' + res[1] + res[1] + res[2] + res[2] + res[3] + res[3];
  }

  return res;
}

export function logoByItem (item, data, _key, _canBeNull, _trySNK, _tryLocal, _isHuman) {

  var res = null;

  if (item) {

      var keys = typeof _key === 'object' && _key != null ? _key : (_key || 'VSTRANA').split(',');
      var key = keys[0];

      res = item.$data ? con(item.$data, 'logo') : null;
      var s = data.cis && data.cis.strany ? data.cis.strany.find(x => x.VSTRANA == item[key]) : null;

      // console.log(item, key, s, data);

      if (!res && s) {
          res = con(s.$data, 'logo');
      }

      try {

        if ((!res || res.includes('nk.png')) && item.VSTRANA == 80 && data.list[0].KODZASTUP && _trySNK) {
          
          // console.log('try');
            var c = con(data.list[0].$data, 'snk', null, null, true);

            if (c) {
              // console.log(c);

              res = c.label;
            }
        }
      } catch (e) {
        console.log('try snk bug');
      }

      try {

        if ((!res || res.includes('nk.png')) && _tryLocal) {
          
          // console.log('try');
            var c = logoByItem(_tryLocal, data, 'VSTRANA', true);

            if (c) {
              res = c;
            }
        }
      } catch (e) {
        console.log('try local bug');
      }

      // console.log(item, res, data, _key, keys, key, _canBeNull);

      if ((!res || res.includes('missing.png') || res.includes('nk.png') || res.includes('empty.png')) && (keys.length > 1 || !_canBeNull)) {
        // console.log(item, keys);
          if (keys.length > 1) {
              res = logoByItem(item, data, keys.splice(1,5), _canBeNull, _trySNK, _tryLocal, _isHuman);
          } else {
              res = cdn + 'empty.png';   
          }
      } 

      if (!res) {
        res = cdn + 'empty.png';     
      }
  } else {
      res = cdn + 'empty.png';   
  }

  // console.log(item.JMENO || item.NAZEV, _isHuman, item.KODZASTUP, item[key], res);

  if ((res.includes('empty') || res.includes('missing')) && item && item.JMENO) {
    res = cdn + 'nk.png';   
  }

  if ((res.includes('empty') || res.includes('missing')) && _isHuman) {
    res = cdn + 'nk.png';   
  }

  if ((res.includes('empty') || res.includes('missing')) && !_isHuman && item && item.KODZASTUP && item.VSTRANA === 90) {
    res = cdn + 'snk.png';
  }

  // console.log(document.querySelector('#app-main').classList.contains('dark'));

  if (document.querySelector('#app-main').classList.contains('dark')) {
    if (res.includes('/nk.png')) res = cdn + 'nk-dark.png';
    if (res.includes('/snk.png')) res = cdn + 'snk-dark.png';
    if (res.includes('/empty.png')) res = cdn + 'empty-dark.png';
  }

  // console.log(res);

  return res;
}

export function townInRegularElectionsAlsoVotesInSenat (year, obvod) {
  var y = Number(year) - 2020;
  var o = Number(obvod) % 3;

  var m = (y / 2) % 3;

  return obvod && o == m;
}

export function partyInCis (VSTRANA, CIS) {
			var party = {};

			CIS.strany.forEach(p => {
				if (p.VSTRANA === VSTRANA) {
					party = p;
				}
				if (p.$coalition) {
					p.$coalition.forEach(m => {
						if (m.VSTRANA === VSTRANA) {
							party = m;
						}
					});
				}
			});

			return party;
		}

    export function daysUntil (day, until) {
      return Math.round((new Date(new Date(day) - (until ? new Date(until) : new Date())).getTime()) / (1000 * 60 * 60 * 24))
    }

export function getMedia (url, nullIfNotFound) {

      // console.log(url);

			url = url.split('://')[1].split('/')[0].split('.');
      url = url[url.length - 2];

      // console.log('->', url);

			var s = 'https://static.programydovoleb.cz/';

			if (url === 'aktualne') return s + 'media/aktualne.jpg';
			if (url === 'blesk') return s + 'media/blesk.jpg';
			if (url === 'ceskenoviny') return s + 'media/ceskenoviny.png';
			if (url === 'iprima') return s + 'media/cnnprimanews.png';
			if (url === 'ceskatelevize') return s + 'media/ct24.jpg';
			if (url === 'denik') return s + 'media/denik.jpg';
			if (url === 'denikn') return s + 'media/denikn.jpg';
			if (url === 'drbna') return s + 'media/drbna.jpg';
			if (url === 'e15') return s + 'media/e15.png';
			if (url === 'echo24') return s + 'media/echo24.jpeg';
			if (url === 'forum24') return s + 'media/forum24.jpg';
			if (url === 'hn') return s + 'media/hn.jpg';
			if (url === 'idnes') return s + 'media/idnes.jpg';
			if (url === 'info') return s + 'media/info.jpg';
			if (url === 'irozhlas') return s + 'media/irozhlas.jpg';
			if (url === 'lidovky') return s + 'media/lidovky.jpg';
			if (url === 'metro') return s + 'media/metro.png';
			if (url === 'nova') return s + 'media/nova.png';
			if (url === 'novinky') return s + 'media/novinky.jpg';
			if (url === 'parlamentnilisty') return s + 'media/parlamentni-listy.jpg';
			if (url === 'reflex') return s + 'media/reflex.jpg';
			if (url === 'respekt') return s + 'media/respekt.jpg';
			if (url === 'rozhlas') return s + 'media/rozhlas.png';
			if (url === 'mujrozhlas') return s + 'media/rozhlas.png';
			if (url === 'seznamzpravy') return s + 'media/seznamzpravy.jpg';
      if (url === 'instagram') return s + 'icon/ig.svg';
      if (url === 'facebook') return s + 'icon/fb.svg';
      if (url === 'fb') return s + 'icon/fb.svg';
      if (url === 'x') return s + 'icon/x.svg';

			return nullIfNotFound ? null : s + 'icon/link.svg'
}

// computed

export function allCandidatesSameNominees () {
			if (!this.current.KODZASTUP || !this.current.$kandidati) return;

			var list = unique(this.current.$kandidati, 'NSTRANA');

			if (list.length === 1 && list[0] === 80) {
				return [this.data.cis.strany.find(x => x.VSTRANA === list[0])]
			}
			
			return this.data.cis.strany.filter(x => list.find(y => y === x.VSTRANA))
		};

		export function allCandidatesSameMembers () {
			if (!this.current.KODZASTUP || !this.current.$kandidati) return;

			var list = unique(this.current.$kandidati, 'PSTRANA');

			if (list.length === 1 && list[0] === 99) {
				return [this.data.cis.strany.find(x => x.VSTRANA === list[0])]
			}
			
			return this.data.cis.strany.filter(x => list.find(y => y === x.VSTRANA))
		}