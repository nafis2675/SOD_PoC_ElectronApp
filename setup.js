#!/usr/bin/env node

/**
 * Object Detection PoC - Electron Setup Script
 * Automates the initial setup process for converting web app to Electron
 */

const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

class ElectronSetup {
    constructor() {
        this.projectRoot = process.cwd();
        this.errors = [];
        this.warnings = [];
    }

    async run() {
        console.log('🚀 Object Detection PoC - Electron Setup');
        console.log('==========================================\n');

        try {
            await this.checkPrerequisites();
            await this.createDirectoryStructure();
            await this.checkExistingFiles();
            await this.setupPythonEnvironment();
            await this.generateIconPlaceholders();
            await this.showNextSteps();
            
            this.showSummary();
            
        } catch (error) {
            console.error('❌ Setup failed:', error.message);
            process.exit(1);
        }
    }

    async checkPrerequisites() {
        console.log('📋 Checking prerequisites...');
        
        // Check Node.js
        try {
            const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
            console.log(`✅ Node.js: ${nodeVersion}`);
            
            if (parseInt(nodeVersion.substring(1)) < 18) {
                this.warnings.push('Node.js version should be 18 or higher');
            }
        } catch (error) {
            this.errors.push('Node.js not found. Please install Node.js 18+');
        }

        // Check Python
        try {
            const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';
            const pythonVersion = execSync(`${pythonCommand} --version`, { encoding: 'utf8' }).trim();
            console.log(`✅ Python: ${pythonVersion}`);
            
            if (!pythonVersion.includes('Python 3.')) {
                this.warnings.push('Python 3.9+ is recommended');
            }
        } catch (error) {
            this.errors.push('Python not found. Please install Python 3.9+');
        }

        // Check npm
        try {
            const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
            console.log(`✅ npm: ${npmVersion}`);
        } catch (error) {
            this.errors.push('npm not found. Please install Node.js with npm');
        }

        if (this.errors.length > 0) {
            console.error('\n❌ Prerequisites not met:');
            this.errors.forEach(error => console.error(`   ${error}`));
            throw new Error('Please install required prerequisites');
        }

        console.log('✅ Prerequisites check completed\n');
    }

    async createDirectoryStructure() {
        console.log('📁 Creating directory structure...');
        
        const directories = [
            'assets',
            'python_backend',
            'python_backend/static',
            'python_backend/static/js',
            'python_backend/static/css',
            'python_backend/templates',
            'dist'
        ];

        for (const dir of directories) {
            const dirPath = path.join(this.projectRoot, dir);
            await fs.ensureDir(dirPath);
            console.log(`   📁 Created: ${dir}`);
        }

        console.log('✅ Directory structure created\n');
    }

    async checkExistingFiles() {
        console.log('🔍 Checking for existing Object Detection files...');
        
        const requiredFiles = [
            'app.py',
            'static/js/app.js',
            'static/css/style.css',
            'templates/index.html',
            'yolo11x.pt'
        ];

        const foundFiles = [];
        const missingFiles = [];

        for (const file of requiredFiles) {
            const filePath = path.join(this.projectRoot, file);
            if (await fs.pathExists(filePath)) {
                foundFiles.push(file);
                console.log(`   ✅ Found: ${file}`);
            } else {
                missingFiles.push(file);
                console.log(`   ❌ Missing: ${file}`);
            }
        }

        if (foundFiles.length > 0) {
            console.log(`\n📋 Ready to copy ${foundFiles.length} existing files to python_backend/`);
            console.log('   Run this setup script with --copy flag to auto-copy files');
        }

        if (missingFiles.length > 0) {
            console.log(`\n⚠️  Missing ${missingFiles.length} files - you'll need to copy them manually`);
            this.warnings.push(`Missing files: ${missingFiles.join(', ')}`);
        }

        console.log();
    }

    async setupPythonEnvironment() {
        console.log('🐍 Setting up Python environment...');
        
        const venvPath = path.join(this.projectRoot, 'python_backend', 'python_env');
        const pythonCommand = process.platform === 'win32' ? 'python' : 'python3';
        const pipCommand = process.platform === 'win32' ? 
            path.join(venvPath, 'Scripts', 'pip') : 
            path.join(venvPath, 'bin', 'pip');

        try {
            // Create virtual environment
            if (!await fs.pathExists(venvPath)) {
                console.log('   Creating Python virtual environment...');
                execSync(`${pythonCommand} -m venv "${venvPath}"`, { stdio: 'inherit' });
                console.log('   ✅ Virtual environment created');
            } else {
                console.log('   ✅ Virtual environment already exists');
            }

            // Install requirements
            const requirementsPath = path.join(this.projectRoot, 'python_backend', 'requirements.txt');
            if (await fs.pathExists(requirementsPath)) {
                console.log('   Installing Python dependencies...');
                execSync(`"${pipCommand}" install -r "${requirementsPath}"`, { stdio: 'inherit' });
                console.log('   ✅ Python dependencies installed');
            }

        } catch (error) {
            this.warnings.push('Python environment setup failed - you may need to set it up manually');
            console.log('   ⚠️  Python environment setup failed');
        }

        console.log();
    }

    async generateIconPlaceholders() {
        console.log('🎨 Generating icon placeholders...');
        
        const iconSizes = {
            'icon.png': 512,
            'icon.ico': 256,
            'icon.icns': 512
        };

        for (const [filename, size] of Object.entries(iconSizes)) {
            const iconPath = path.join(this.projectRoot, 'assets', filename);
            
            if (!await fs.pathExists(iconPath)) {
                // Create a simple placeholder icon info file
                const placeholderInfo = {
                    filename: filename,
                    requiredSize: `${size}x${size}`,
                    format: path.extname(filename).substring(1).toUpperCase(),
                    note: 'Replace this with your actual application icon'
                };
                
                const infoPath = path.join(this.projectRoot, 'assets', `${filename}.info.json`);
                await fs.writeJSON(infoPath, placeholderInfo, { spaces: 2 });
                
                console.log(`   📋 Created placeholder info: ${filename} (${size}x${size})`);
            }
        }

        console.log('   ℹ️  Replace placeholder icons with actual application icons');
        console.log('✅ Icon placeholders created\n');
    }

    async showNextSteps() {
        console.log('📋 Next Steps:');
        console.log('==============');
        
        const steps = [
            'Copy your existing Object Detection files to python_backend/',
            'Replace icon placeholders in assets/ with actual icons',
            'Test the application: npm run dev',
            'Build for distribution: npm run build'
        ];

        steps.forEach((step, index) => {
            console.log(`${index + 1}. ${step}`);
        });

        console.log('\n📚 For detailed instructions, see: setup-electron.md\n');
    }

    showSummary() {
        console.log('📊 Setup Summary:');
        console.log('=================');
        
        if (this.warnings.length > 0) {
            console.log('\n⚠️  Warnings:');
            this.warnings.forEach(warning => console.log(`   ${warning}`));
        }

        if (this.errors.length > 0) {
            console.log('\n❌ Errors:');
            this.errors.forEach(error => console.log(`   ${error}`));
        }

        console.log('\n🎉 Basic Electron setup completed!');
        console.log('📖 Read setup-electron.md for complete instructions');
    }
}

// Command line interface
if (require.main === module) {
    const setup = new ElectronSetup();
    setup.run().catch(error => {
        console.error('Setup failed:', error);
        process.exit(1);
    });
}

module.exports = ElectronSetup;
