document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('receiverForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    

    const validationRules = {
        fullName: {
            required: true,
            minLength: 2,
            pattern: /^[a-zA-Z\s]+$/,
            message: 'Please enter a valid full name (letters and spaces only)'
        },
        age: {
            required: true,
            min: 1,
            max: 120,
            message: 'Age must be between 1 and 120 years'
        },
        gender: {
            required: true,
            message: 'Please select your gender'
        },
        contactNumber: {
            required: true,
            pattern: /^[\d\s\-\+\(\)]{10,15}$/,
            message: 'Please enter a valid contact number'
        },
        bloodGroup: {
            required: true,
            message: 'Please select your blood group'
        },
        urgencyLevel: {
            required: true,
            message: 'Please select the urgency level'
        },
        requiredOrgans: {
            required: true,
            minChecked: 1,
            message: 'Please select at least one required organ'
        },
        hospitalAffiliation: {
            required: true,
            minLength: 10,
            message: 'Please provide hospital or doctor details (minimum 10 characters)'
        },
        consent: {
            required: true,
            message: 'Consent is required to proceed'
        }
    };


    function validateField(fieldName, value) {
        const rules = validationRules[fieldName];
        if (!rules) return { isValid: true };

        const errors = [];


        if (rules.required && (!value || value.trim() === '')) {
            errors.push('This field is required');
        }

        if (!value || value.trim() === '') {
            return { isValid: errors.length === 0, errors };
        }


        if (rules.pattern && !rules.pattern.test(value)) {
            errors.push(rules.message);
        }


        if (rules.minLength && value.length < rules.minLength) {
            errors.push(`Minimum ${rules.minLength} characters required`);
        }


        if (rules.min !== undefined || rules.max !== undefined) {
            const numValue = parseInt(value);
            if (isNaN(numValue)) {
                errors.push('Please enter a valid number');
            } else {
                if (rules.min !== undefined && numValue < rules.min) {
                    errors.push(`Value must be at least ${rules.min}`);
                }
                if (rules.max !== undefined && numValue > rules.max) {
                    errors.push(`Value must be at most ${rules.max}`);
                }
            }
        }

        return { isValid: errors.length === 0, errors };
    }


    function validateRequiredOrgans() {
        const checkboxes = form.querySelectorAll('input[name="requiredOrgans"]:checked');
        const rules = validationRules.requiredOrgans;
        
        if (rules.required && checkboxes.length < rules.minChecked) {
            return { isValid: false, errors: [rules.message] };
        }
        
        return { isValid: true, errors: [] };
    }


    function showError(fieldName, errors) {
        const errorElement = document.getElementById(fieldName + 'Error');
        const inputElement = document.getElementById(fieldName) || 
                           document.querySelector(`[name="${fieldName}"]`);
        
        if (errorElement) {
            errorElement.textContent = errors.length > 0 ? errors[0] : '';
        }
        
        if (inputElement) {
            if (errors.length > 0) {
                inputElement.classList.add('error');
                inputElement.classList.remove('success');
            } else {
                inputElement.classList.remove('error');
                inputElement.classList.add('success');
            }
        }
    }


    function setupRealTimeValidation() {
        
        ['fullName', 'age', 'contactNumber', 'gender', 'bloodGroup', 'urgencyLevel', 'hospitalAffiliation'].forEach(fieldName => {
            const field = document.getElementById(fieldName);
            if (field) {
                field.addEventListener('blur', function() {
                    const validation = validateField(fieldName, this.value);
                    showError(fieldName, validation.errors);
                });

                field.addEventListener('input', function() {
                    
                    if (this.classList.contains('error')) {
                        this.classList.remove('error');
                        const errorElement = document.getElementById(fieldName + 'Error');
                        if (errorElement) errorElement.textContent = '';
                    }
                });
            }
        });

        
        const organCheckboxes = form.querySelectorAll('input[name="requiredOrgans"]');
        organCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const validation = validateRequiredOrgans();
                showError('requiredOrgans', validation.errors);
            });
        });

        
        const consentCheckbox = document.getElementById('consent');
        if (consentCheckbox) {
            consentCheckbox.addEventListener('change', function() {
                const validation = validateField('consent', this.checked);
                showError('consent', validation.errors);
            });
        }
    }

    
    function validateForm() {
        let isValid = true;
        const formData = new FormData(form);
        
        
        ['fullName', 'age', 'gender', 'contactNumber', 'bloodGroup', 'urgencyLevel', 'hospitalAffiliation'].forEach(fieldName => {
            const value = formData.get(fieldName);
            const validation = validateField(fieldName, value);
            showError(fieldName, validation.errors);
            if (!validation.isValid) isValid = false;
        });

        const organsValidation = validateRequiredOrgans();
        showError('requiredOrgans', organsValidation.errors);
        if (!organsValidation.isValid) isValid = false;

        const consentValue = formData.get('consent');
        const consentValidation = validateField('consent', consentValue);
        showError('consent', consentValidation.errors);
        if (!consentValidation.isValid) isValid = false;

        return isValid;
    }

    function handleSubmit(event) {
        event.preventDefault();
        
        if (!validateForm()) {
            
            const firstError = form.querySelector('.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstError.focus();
            }
            return;
        }

        
        submitBtn.classList.add('btn-loading');
        submitBtn.disabled = true;

        //
        const formData = new FormData(form);
        const data = {
            fullName: formData.get('fullName'),
            age: parseInt(formData.get('age')),
            gender: formData.get('gender'),
            contactNumber: formData.get('contactNumber'),
            bloodGroup: formData.get('bloodGroup'),
            urgencyLevel: formData.get('urgencyLevel'),
            requiredOrgans: formData.getAll('requiredOrgans'),
            medicalDocuments: formData.getAll('medicalDocuments'),
            hospitalAffiliation: formData.get('hospitalAffiliation'),
            consent: formData.get('consent') === 'on'
        };

        setTimeout(() => {
            console.log('Form submitted:', data);

            alert('Your organ request has been submitted successfully! Our medical team will review your request and contact you within 24 hours.');

            form.reset();

            submitBtn.classList.remove('btn-loading');
            submitBtn.disabled = false;
            
           
            form.querySelectorAll('.error, .success').forEach(element => {
                element.classList.remove('error', 'success');
            });
            
            form.querySelectorAll('.error-message').forEach(element => {
                element.textContent = '';
            });
            
        }, 2000);
    }


    setupRealTimeValidation();
    form.addEventListener('submit', handleSubmit);
    
   
    const firstField = document.getElementById('fullName');
    if (firstField) {
        setTimeout(() => firstField.focus(), 500);
    }
});

function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');
    
    if (mobileMenu.style.display === 'block') {
        mobileMenu.style.display = 'none';
        menuIcon.className = 'fas fa-bars';
    } else {
        mobileMenu.style.display = 'block';
        menuIcon.className = 'fas fa-times';
    }
}


document.addEventListener('click', function(event) {
    const mobileMenu = document.getElementById('mobile-menu');
    const menuBtn = document.querySelector('.mobile-menu-btn');
    
    if (mobileMenu && menuBtn && 
        !mobileMenu.contains(event.target) && 
        !menuBtn.contains(event.target) &&
        mobileMenu.style.display === 'block') {
        mobileMenu.style.display = 'none';
        document.getElementById('menu-icon').className = 'fas fa-bars';
    }
});


document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});


window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.backdropFilter = 'blur(15px)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.9)';
        header.style.backdropFilter = 'blur(12px)';
    }
});


document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' && event.target.tagName !== 'BUTTON' && event.target.type !== 'submit') {
        const form = event.target.closest('form');
        if (form && form.id === 'receiverForm') {
            event.preventDefault();
            
            const inputs = Array.from(form.querySelectorAll('input, select, textarea'));
            const currentIndex = inputs.indexOf(event.target);
            if (currentIndex > -1 && currentIndex < inputs.length - 1) {
                inputs[currentIndex + 1].focus();
            }
        }
    }
});