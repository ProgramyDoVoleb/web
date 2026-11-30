import { useData } from '@/stores/data';
import { useEnums } from '@/stores/enums';
import { colorByItem, logoByItem, date, sortBy} from '@/pdv/helpers';

export default {
	name: 'party-colab',
	props: ['history', 'VSTRANA'],
	components: {
	},
	computed: {
		enums: function () {
			return useEnums()
		},
		$coal: function () {
			return this.history.list[0].$coalitions;
		}
	},
	methods: {
		colorByItem, logoByItem, date, sortBy
	}
};
