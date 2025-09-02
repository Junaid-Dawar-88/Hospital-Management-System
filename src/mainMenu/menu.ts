/* eslint-disable no-await-in-loop */
import inquirer from 'inquirer';
import {patientMenu} from '../controllers/patientManage/patient';
import {doctorManagement} from '../controllers/doctorManage/doctor';
import {appointmentManag} from '../controllers/appointment/appointment';
import {allReport} from '../controllers/report/report';

export async function menu() {
	while (true) {
		console.log('-------- MAIN MENU ---------');
		const {action} = await inquirer.prompt([
			{
				type: 'list',
				name: 'action',
				message: 'Select the following option: ',
				choices: [
					{name: 'Manage Patients', value: 'patient'},
					{name: 'Manage Doctors', value: 'doctor'},
					{name: 'Manage Appointments', value: 'appointment'},
					{name: 'Manage Reports', value: 'report'},
					{name: 'Exit', value: 'exit'},
				],
			},
		]);
		switch (action) {
			case 'patient':
				await patientMenu();
				break;
			case 'doctor':
				await doctorManagement();
				break;
			case 'appointment':
				await appointmentManag();
				break;
			case 'report':
				await allReport();
				break;
			case 'exit':
				console.log('Exiting system...');
				process.exit(0);
				break;
			default:
				console.log('Invalid option selected.');
				break;
		}
	}
}
