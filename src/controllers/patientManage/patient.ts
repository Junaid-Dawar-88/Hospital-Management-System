/* eslint-disable no-await-in-loop */
import inquirer from 'inquirer';
import {menu} from '../../mainMenu/menu';
import prisma from '../../database/data';

export async function patientMenu() {
	while (true) {
		console.log(' ---------- PATIENT MENU ------------ ');
		const {action} = await inquirer.prompt([
			{
				type: 'list',
				name: 'action',
				message: 'Select the following option: ',
				choices: [
					{name: 'Add new patient', value: 'addPatient'},
					{name: 'List all patients', value: 'patientList'},
					{name: 'Search patient by name or id', value: 'search'},
					{name: 'Update patient info', value: 'update'},
					{name: 'Delete patient record', value: 'delete'},
					{name: 'Exit', value: 'exit'},
				],
			},
		]);

		switch (action) {
			case 'addPatient':
				await patientManage();
				break;
			case 'patientList':
				await showPatient();
				break;
			case 'search':
				await searchPatient();
				break;
			case 'update':
				await updatePatient();
				break;
			case 'delete':
				await deletePatient();
				break;
			case 'exit':
				await menu();
				break;
			default:
				break;
		}
	}
}

async function patientManage() {
	const {patientName, patientAge, patientGender, patientDisease, phone}
	= await inquirer.prompt([
		{
			type: 'input',
			name: 'patientName',
			message: 'Enter patient name: ',
			validate: input => input.trim() ? true : 'Please enter patient name',
		},
		{
			type: 'input',
			name: 'patientAge',
			message: 'Enter patient age: ',
			validate(input) {
				const age = Number(input);
				return age > 0 ? true : 'Please enter a valid age';
			},
			filter: input => Number(input),
		},
		{
			type: 'list',
			name: 'patientGender',
			message: 'Select patient gender: ',
			choices: ['Male', 'Female', 'Other'],
		},
		{
			type: 'input',
			name: 'phone',
			message: 'Enter patient mobile number: ',
			validate: input =>
				input.trim() ? true : 'Please enter patient mobile number',
		},
		{
			type: 'input',
			name: 'patientDisease',
			message: 'Enter patient disease: ',
			validate: input =>
				input.trim() ? true : 'Please enter patient disease',
		},
	]);
	await prisma.patient.create({
		data: {
			name: patientName,
			age: patientAge,
			gender: patientGender,
			contact: phone,
			disease: patientDisease,
		},
	});
	console.log('PATIENT DATA DADDED SUCCESSFULLY!');
}

async function showPatient() {
	console.log('--------- PATIENT LIST ------------');
	const patientLists = await prisma.patient.findMany();
	const result = patientLists.map(pat => ({
		id: pat.id,
		name: pat.name,
		disease: pat.disease,
	}));
	console.table(result);
}

async function searchPatient() {
	console.log('------- SEARCH PATIENT -------');
	const {id} = await inquirer.prompt([
		{
			type: 'input',
			name: 'id',
			message: 'Enter patient id to search: ',
			validate: input => input.trim() ? true : 'Please enter valid id',
		},
	]);
	const searchResult = await prisma.patient.findMany({
		where: {
			OR: [
				{id: Number(id)},
				{name: {contains: id}},
			],
		},
		select: {
			id: true,
			name: true,
			age: true,
			gender: true,
			contact: true,
			disease: true,
		},
	});
	if (searchResult.length === 0) {
		console.log('No patient found with the given id or name.');
	} else {
		console.table(searchResult);
	}
}

export async function updatePatient() {
	console.log('----- UPDATE PATIENT -------');

	const {updateId} = await inquirer.prompt([
		{
			type: 'input',
			name: 'updateId',
			message: 'Enter patient id to update: ',
			validate: input =>
				!isNaN(Number(input)) && Number(input) > 0
					? true
					: 'Please enter a valid numeric id',
		},
	]);

	const patient = await prisma.patient.findUnique({
		where: {id: Number(updateId)},
	});

	if (!patient) {
		console.log(' No patient found with the given id.');
		return;
	}

	console.log('\nCurrent Patient Details:');
	console.table(patient);

	const {newName} = await inquirer.prompt([
		{
			type: 'input',
			name: 'newName',
			message: 'Enter new name (leave blank to keep current): ',
		},
	]);

	const result = await prisma.patient.update({
		where: {id: patient.id},
		data: {
			name: newName.trim() || patient.name,
		},
	});

	console.log('\n Patient updated successfully:');
	console.table(result);
}

async function deletePatient() {
	console.log('------- DELETE PATIENT --------');
	const {selectId} = await inquirer.prompt([
		{
			type: 'input',
			name: 'selectId',
			message: 'Enter patient id to delete: ',
		},
	]);

	const patient = await prisma.patient.findUnique({
		where: {id: Number(selectId)},
	});

	if (!patient) {
		console.log('No patient detail found!');
		return;
	}

	console.log(patient);

	const {deleteId} = await inquirer.prompt([
		{
			type: 'input',
			name: 'deleteId',
			message: 'Are you sure you want to delete (yes/no): ',
			choices: ['YES', 'NO'],
		},
	]);
	if (deleteId.toLowerCase() === 'no') {
		return patientMenu();
	}

	if (deleteId.toLowerCase() === 'yes') {
		await prisma.patient.delete({
			where: {id: Number(selectId)},
		});
	}

	console.log('Patient deleted successfully!');
}
