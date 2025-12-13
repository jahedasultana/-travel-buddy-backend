const { execSync } = require('child_process');

try {
    console.log('Pushing database schema...');
    execSync('npx prisma db push', { stdio: 'inherit' });
    console.log('Database schema updated successfully!');
} catch (error) {
    console.error('Database push failed:', error.message);
    process.exit(1);
}