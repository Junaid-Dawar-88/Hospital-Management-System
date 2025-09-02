/* eslint-disable default-case */
import inquirer from 'inquirer';
/* eslint-disable no-await-in-loop */
import {menu} from '../../mainMenu/menu';
import prisma from '../../database/data';

export async function allReport() {
	while (true) {
		console.log('------- ALL REPORT -------');
		const {action} = await inquirer.prompt([
			{
				type: 'list',
				name: 'action',
				message: 'Select the following option: ',
				choices: [
					{name: 'Patient History', value: 'pHistory'},
					{name: 'Doctor History', value: 'dHistory'},
					{name: 'Exit', value: 'exit'},
				],
			},
		]);
		switch (action) {
			case 'pHistory':
				await pateintHistory();
				break;
			case 'dHistory':
				await doctorHistory();
				break;
			case 'exit':
				await menu();
				break;
		}
	}
}

async function pateintHistory() {
	const pateintReport = await prisma.patient.findMany();
	console.table(pateintReport);
}

async function doctorHistory() {
	const doctorReport = await prisma.doctor.findMany();

	console.table(doctorReport);
}
