import inquirer from 'inquirer';
import {menu} from '../../mainMenu/menu';
import prisma from '../../database/data';
/* eslint-disable no-await-in-loop */

export async function appointmentManag() {
	while (true) {
		console.log('-------- APPOINTMENT MANAGEMENT --------');
		const {action} = await inquirer.prompt([
			{
				type: 'list',
				name: 'action',
				message: 'Select the followeing option: ',
				choices: [
					{name: 'Schedule Appointment', value: 'schedule'},
					{name: 'View Appointments', value: 'view'},
					{name: 'Update Appointment', value: 'update'},
					{name: 'Cancel Appointment', value: 'concel'},
					{name: 'Exit Appointment', value: 'exit'},
				],
			},
		]);
		switch (action) {
			case 'schedule':
				await createAppointment();
				break;
			case 'view':
				await viewAppointmentList();
				break;
			case 'update':
				await updateAppointment();
				break;
			case 'concel':
				await concelAppointment();
				break;
			case 'exit':
				await menu();
				break;
			default:
				console.log('please select valid option!');
		}
	}
}

async function createAppointment() {
	console.log('-------- Schedule Appointment -------');

	const patientList = await prisma.patient.findMany();
	const patientResult = patientList.map(P => ({
		name: `${P.id} , ${P.name} (${P.disease})`,
		value: P.id,
	}));

	if (patientResult.length === 0) {
		console.log(' No patients found. Please add a patient first.');
		return;
	}

	const doctorList = await prisma.doctor.findMany();
	const doctorResult = doctorList.map(D => ({
		name: `${D.id} , ${D.name} (${D.specialization})`,
		value: D.id,
	}));

	if (doctorResult.length === 0) {
		console.log(' No doctors found. Please add a doctor first.');
		return;
	}

	const {patient, doctor} = await inquirer.prompt([
		{
			type: 'list',
			name: 'patient',
			message: 'Select patient: ',
			choices: patientResult,
		},
		{
			type: 'list',
			name: 'doctor',
			message: 'Select doctor: ',
			choices: doctorResult,
		},
	]);

	await prisma.appointment.create({
		data: {
			patientId: patient,
			doctorId: doctor,
		},
	});
	const dated = await prisma.appointment.findFirst();
	console.log(dated);

	console.log(` Appointment created for Patient ${patient} with Doctor ${doctor}`);
}

async function viewAppointmentList() {
	console.log('----------- VIEW ALL APPOINTMENT -------------');
	const list = await prisma.appointment.findMany();
	console.table(list);
}

async function updateAppointment() {
	console.log('----- UPDATE APPOINTMENT -------');
	const {updateId} = await inquirer.prompt([
		{
			type: 'input',
			name: 'updateId',
			message: 'Enter appointment id: ',
			validate: input => input.trim() ? true : 'Enter valid id',
		},
	]);

	const appoint = await prisma.appointment.findFirst({
		where: {id: Number(updateId)},
		include: {doctor: true, patient: true},
	});

	if (!appoint) {
		console.log(' No appointment found with the given id.');
		return;
	}

	console.log('\nCurrent Appointment Details:');
	console.table([{
		ID: appoint.id,
		Patient: appoint.patient?.name,
		Doctor: appoint.doctor?.name,
		Date: appoint.date,
	}]);

	const doctorList = await prisma.doctor.findMany();
	const doctorResult = doctorList.map(D => ({
		name: `${D.id} - ${D.name} (${D.specialization})`,
		value: D.id,
	}));

	const {newDoctor} = await inquirer.prompt([
		{
			type: 'list',
			name: 'newDoctor',
			message: 'Select new doctor: ',
			choices: doctorResult,
		},
	]);

	const result = await prisma.appointment.update({
		where: {id: Number(updateId)},
		data: {doctorId: newDoctor},
		include: {doctor: true, patient: true},
	});

	console.log('\n Appointment updated successfully:');
	console.table([{
		ID: result.id,
		Patient: result.patient?.name,
		Doctor: result.doctor?.name,
		Date: result.date,
	}]);
}

async function concelAppointment() {
	console.log('---------- CONCEL APPOINTMENT -----------');
	const appList = await prisma.appointment.findMany();
	const delApp = appList.map(A => ({
		name: `${A.id} , ${A.date}`,
		value: A.id,
	}));
	const {deleById} = await inquirer.prompt([
		{
			type: 'list',
			name: 'deleById',
			message: 'Select option to delete: ',
			choices: delApp,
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
		await prisma.appointment.delete({
			where: {
				id: deleById,
			},
		});
		console.log('Doctor deleted successfully.');
	} else {
		return appointmentManag();
	}
}
