import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title
} from 'chart.js';

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title
);

const Dashboard = ({ tasks }) => {
    const statusCounts = {
        "To Do": 0,
        "In Progress": 0,
        "Done": 0
    };

    tasks.forEach(task => {
        const status = task.status || "To Do";
        if (statusCounts[status] !== undefined) {
            statusCounts[status]++;
        }
    });

    const data = {
        labels: Object.keys(statusCounts),
        datasets: [
            {
                label: '# of Tasks',
                data: Object.values(statusCounts),
                backgroundColor: [
                    '#000000', // To Do - Black
                    '#808080', // In Progress - Gray
                    '#ffffff', // Done - White
                ],
                borderColor: [
                    '#ffffff',
                    '#ffffff',
                    '#ffffff',
                ],
                borderWidth: 2,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: 'white'
                }
            },
            title: {
                display: true,
                text: 'Task Distribution',
                color: 'white'
            },
        },
    };

    return (
        <div className="dashboard-container">
            <h3 style={{ marginBottom: '10px', textAlign: 'center' }}>Progress</h3>
            <div style={{ maxWidth: '300px', margin: '0 auto' }}>
                <Doughnut data={data} options={options} />
            </div>
        </div>
    );
};

export default Dashboard;
