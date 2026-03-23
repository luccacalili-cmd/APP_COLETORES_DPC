const { exec } = require('child_process');
// Adicionamos o comando direto e garantimos que o log apareça
const child = exec('npx vite --host', { stdio: 'inherit' });

child.stdout.on('data', (data) => {
    console.log(data.toString());
});

child.stderr.on('data', (data) => {
    console.error(data.toString());
});