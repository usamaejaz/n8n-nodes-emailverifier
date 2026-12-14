import type { INodeProperties } from 'n8n-workflow';

const showOnlyForEmail = {
	resource: ['email'],
};

const showOnlyForEmailVerify = {
	operation: ['verify'],
	resource: ['email'],
};

const showOnlyForEmailEnrich = {
	operation: ['enrich'],
	resource: ['email'],
};

export const emailDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForEmail,
		},
		options: [
			{
				name: 'Verify',
				value: 'verify',
				action: 'Verify an email address',
				description: 'Check an email address and return its status, recommended action, and signals',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/verify',
					},
				},
			},
			{
				name: 'Enrich',
				value: 'enrich',
				action: 'Enrich an email address',
				description:
					'Look up a professional profile and company details, using 20 credits per match and none on a miss',
				routing: {
					request: {
						method: 'POST',
						url: '/api/v1/enrich',
					},
				},
			},
		],
		default: 'verify',
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@example.com',
		description: 'The email address to verify',
		required: true,
		default: '',
		displayOptions: {
			show: showOnlyForEmailVerify,
		},
		routing: {
			send: {
				type: 'body',
				property: 'email',
			},
		},
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@example.com',
		description: 'The email address to enrich',
		required: true,
		default: '',
		displayOptions: {
			show: showOnlyForEmailEnrich,
		},
		routing: {
			send: {
				type: 'body',
				property: 'email',
			},
		},
	},
];
