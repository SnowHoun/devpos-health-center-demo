document.addEventListener('DOMContentLoaded', () => {
    const appointmentForm = document.getElementById('appointmentForm');
    const formResponse = document.getElementById('formResponse');

    if (appointmentForm) {
        appointmentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullName = document.getElementById('fullName').value;
            const department = document.getElementById('department').value;
            const date = document.getElementById('date').value;

            formResponse.style.color = '#28a745';
            formResponse.textContent = `Thank you, ${fullName}. Request submitted for ${department.toUpperCase()} on ${date}.`;
            appointmentForm.reset();
        });
    }
});