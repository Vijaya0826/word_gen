class SignUp {
    constructor(data) {
        this.email = data.email;
        this.password = data.password;
        this.job_title = data.job_title;
    }

    validate() {
        const errors = [];
        
        if (!this.email || !this.email.includes('@')) {
            errors.push('Valid email is required');
        }
        
        if (!this.password || this.password.length < 6) {
            errors.push('Password must be at least 6 characters');
        }
        
        if (!this.job_title || this.job_title.trim() === '') {
            errors.push('Job title is required');
        }
        
        return errors;
    }
}

class Login {
    constructor(data) {
        this.email = data.email;
        this.password = data.password;
    }

    validate() {
        const errors = [];
        
        if (!this.email || !this.email.includes('@')) {
            errors.push('Valid email is required');
        }
        
        if (!this.password) {
            errors.push('Password is required');
        }
        
        return errors;
    }
}

class Token {
    constructor(access_token, token_type = 'bearer') {
        this.access_token = access_token;
        this.token_type = token_type;
    }
}

module.exports = {
    SignUp,
    Login,
    Token
};
