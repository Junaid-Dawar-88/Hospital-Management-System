import inquirer from 'inquirer';
import prisma from '../../database/data';
import {menu} from '../../mainMenu/menu';
/* eslint-disable no-await-in-loop */

export async function doctorManagement() {
	while (true) {
		console.log('------- DOCOTR MANAGEMENT -------');
		const {action} = await inquirer.prompt([
			{
				type: 'list',
				name: 'action',
				message: 'Select following option: ',
				choices: [
					{name: 'Add Doctor name', value: 'add'},
					{name: 'Show List Doctors', value: 'list'},
					{name: 'Search Doctor', value: 'search'},
					{name: 'Delete Doctor', value: 'delete'},
					{name: 'Exit', value: 'exit'},
				],
			},
		]);
		switch (action) {
			case 'add':
				await addDoctor();
				break;
			case 'list':
				await showList();
				break;
			case 'search':
				await searchDoctor();
				break;
			case 'delete':
				await deleteDoctor();
				break;
			case 'exit':
				await menu();
				break;
			default:
				console.log('Invalid option selected.');
				break;
		}
	}
}

async function addDoctor() {
	const {doctorName, specialization, slots} = await inquirer.prompt([
		{
			type: 'input',
			name: 'doctorName',
			message: 'Add new doctor: ',
			validate: input => input.trim() ? true : 'Please Add new Doctor',
		},
		{
			type: 'input',
			name: 'specialization',
			message: 'Add doctor specialization: ',
			validate: input =>
				input.trim() ? true : 'Please enter doctor specialization',
		},
		{
			type: 'input',
			name: 'slots',
			message: 'Enter doctor slots: ',
			validate: input =>
				input.trim() ? true : 'Please enter doctor slots',
		},
	]);
	await prisma.doctor.create({
		data: {
			name: doctorName,
			specialization,
			availableSlots: Number(slots),
		},
	});
}

async function showList() {
	console.log('-------- DOCTOR LIST --------');
	const resultDoctor = await prisma.doctor.findMany();
	console.table(resultDoctor);
}

export async function searchDoctor() {
	console.log('-------- SEARCH DOCTOR BY NAME OR SPECIALIZATION ---------');

	const {search} = await inquirer.prompt([
		{
			type: 'input',
			name: 'search',
			message: 'Enter doctor name or specialization to search: ',
			validate: input => input.trim() ? true : 'Please enter a valid input',
		},
	]);

	const resultSearch = await prisma.doctor.findMany({
		where: {
			OR: [
				{
					name: {
						contains: search,
					},
				},
				{
					specialization: {
						contains: search,
					},
				},
			],
		},
	});

	if (resultSearch.length > 0) {
		console.log('Doctors found:');
		console.table(resultSearch);
	} else {
		console.log('No doctors found with given input.');
	}
}

async function deleteDoctor() {
	console.log('-------- DELETE DOCTOR BY ID --------');
	const deleteData = await prisma.doctor.findMany();

	const result = deleteData.map(de => ({
		name: `id: ${de.id} , ${de.name}`,
		value: de.id,
	}));

	const {deleById} = await inquirer.prompt([
		{
			type: 'list',
			name: 'deleById',
			message: 'Select option to delete: ',
			choices: result,
		},
	]);

	const {confirm} = await inquirer.prompt([
		{
			type: 'list',
			name: 'confirm',
			message: 'Are you sure you want to delete?',
			choices: ['YES', 'NO'],
		},
	]);

	if (confirm === 'YES') {
		await prisma.doctor.delete({
			where: {
				id: deleById,
			},
		});
		console.log('Doctor deleted successfully.');
	} else {
		return doctorManagement();
	}
}
