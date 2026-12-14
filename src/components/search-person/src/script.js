import {useData} from '@/stores/data';
import { api } from '@/stores/core'
import { date, url } from '@/pdv/helpers';
import { useEnums } from '@/stores/enums';
import { colorByItem, logoByItem } from '@/pdv/helpers';
import axios from 'axios';
import { useNotifications } from '@/stores/notifications'

function dia (str) {

	var d = String(str);
	// ('áčďéěíľĺňóřšťúůýžäßöü')
	('cčrřsšzžäßöü ').split('').forEach(char => {
		d = d.split(char).join('_');
	});

	return url(d);
} 

export default {
	name: 'search-person',
	props: ['elections', 'cb', 'link', 'datum', 'area', 'profiles', 'options'],
	data: function () {
		return {
			query: null,
			specify: null,
			dia: null,
			raw: null,
			progress: false,
			filterTypes: ['EP', 'KV', 'KZ', 'PREZ', 'SENAT', 'PS'],
			filterOptions: ['EP', 'KV', 'KZ', 'PREZ', 'SENAT', 'PS'],
			filterByPerson: null,
			list: null,
			profile: {
				show: false,
				list: [],
				title: null,
				JMENO: null,
				PRIJMENI: null,
				description: null,
				sending: false,
				sent: false
			},

		}
	},
	computed: {
		$store: function () {
			return useData()
		},
		enums: function () {
			return useEnums()
		},
		list2: function () {

			// if (!this.dia) return null;

			// var spl = this.dia.split('-');

			// var link = 'person/list/' + spl[spl.length - 1] + (this.filterTypes.length > 0 ? ';' + this.filterTypes.join(',') : '');

			// // if (this.datum) link += ':' + this.datum;
			// // if (this.elections && !this.datum) link += ':' + this.elections;

			// var d = this.$store.getters.pdv(link);

			// if (d && d.cis.kraje && d.cis.kraje.length > 0) {
			// 	var arr = [];

			// 	d.cis.kraje.forEach(item => {
			// 		if (!arr.find(x => x.KRAJ === item.KRAJ) && String(item.NUTS).length === 5) {
			// 			arr.push(item);
			// 		}
			// 	});

			// 	arr.sort((a, b) => a.NAZEV.localeCompare(b.NAZEV, 'cs'));

			// 	d.cis.kraje = arr;
			// } 

			// return d;

			return null;
		},
		results: function () {
			if (!this.list) return null;

			this.progress = false;

			var arr = this.list.cis.volby;
			var hash = url(this.query);
			var hashSpecify = url(this.specify || '');

			// console.log(hashSpecify);

			this.list.list.sort((a, b) => a.JMENO.localeCompare(b.JMENO, 'cs'));
			this.list.list.sort((a, b) => a.PRIJMENI.localeCompare(b.PRIJMENI, 'cs'));

			arr.forEach(el => {
				el.$kandidati = this.list.list.filter(x => x.volby === el.id && url(x.PRIJMENI).split(hash).length > 1 && (!this.specify || url(x.JMENO).split(hashSpecify).length > 1));
			});

			arr.sort((a, b) => (b.datum || '2099-12-31').localeCompare((a.datum || '2099-12-31'), 'cs'));

			var finalArr = [];

			if (this.filterByPerson) {
				arr.forEach(el => {

					var check = el.$kandidati.filter(x => this.relevantByAge(x, el) || x === this.filterByPerson);

					if (check.length > 0) {

						var o = el;
							o.$kandidati = check;

						finalArr.push(o);
					}
				});
			} else {
				finalArr = arr;
			}
			
			return finalArr.filter(x => x.$kandidati.length > 0);
		},
		profilesList: function () {
			var arr = [];
			var hash = url(this.query);
			var hashspecify = url(this.specify || '');

			if (this.profiles) {
				arr = this.profiles.filter(x => x.hash.includes(hash) && (this.specify ? x.hash.includes(hashspecify) : true));
			}

			return arr;
		}
	},
	methods: {
		date,
		colorByItem,
		search: function () {
			if (this.progress) return;

			this.progress = true;
			this.dia = null;
			this.list = null;

			const notify = useNotifications();
			var note = notify.add('Hledám kandidáta');

			setTimeout(() => {
				this.dia = dia(this.query.toLowerCase());
				if (!this.dia) return null;
				
				var query = this.dia.split('-')[0];
				var hash = url(this.query); 

				axios.post(api + 'person/list-indexed', {
					query,
					hash,
					limit: this.filterTypes
				}).then(response => {
					this.progress = false;

					notify.update(note, 'Hledání dokončeno', 'green');

					if (response.data.code === 200) {
						var d = response.data;

						if (d && d.cis.kraje && d.cis.kraje.length > 0) {
							var arr = [];

							d.cis.kraje.forEach(item => {
								if (!arr.find(x => x.KRAJ === item.KRAJ) && String(item.NUTS).length === 5) {
									arr.push(item);
								}
							});

							arr.sort((a, b) => a.NAZEV.localeCompare(b.NAZEV, 'cs'));

							d.cis.kraje = arr;
						} 

						this.list = d;
					}
				})
			}, 250);
			
		},
		send_profile_suggestion: function () {
			if (this.profile.sending) return;
			this.profile.sending = true;

			axios.post(api + 'profile/add?c=' + (new Date().getTime()), {
				title: this.profile.JMENO + ' ' + this.profile.PRIJMENI,
				hash: url(this.profile.JMENO + ' ' + this.profile.PRIJMENI),
				description: this.profile.description,
				list: this.profile.list,
				JMENO: this.profile.JMENO,
				PRIJMENI: this.profile.PRIJMENI
			}).then(response => {
				this.profile.sending = false;
				this.profile.sent = true;

				setTimeout(() => this.profile.sent = false, 1500);
			});
		},
		toggleUpcoming: function () {
			if (this.filterTypes.find(x => x === 'UPCOMING')) {
				this.filterTypes.splice(this.filterTypes.indexOf('UPCOMING'), 1)
			} else {
				this.filterTypes.push('UPCOMING')	
			}
			console.log(this.filter);
		},
		relevantByAge: function (person, election) {
			var relevant = false;

			if (this.filterByPerson) {
				var last = this.filterByPerson;
				var prevEl = this.list.cis.volby.find(x => x.id === last.volby);

				if (last.VEK && prevEl.datum && last.VEK >= person.VEK && last.JMENO === person.JMENO) {
					var diffEl = Number(prevEl.datum.split('-')[0]) - Number(election.datum.split('-')[0]);
					var diffPe = last.VEK - person.VEK;

					if (Math.abs(diffEl - diffPe) < 2) {
						relevant = true;
					}
				}
			}

			return relevant;
		}
	},
	mounted: function () {
		if (this.options) {
			this.filterTypes = [];
			this.options.split(',').forEach(x => this.filterTypes.push(x));
		}
	}
};
