'use strict';

/* ====================
    Лабораторная работа № 12. Валидация форм.
    Вариант 12 (базовый): форма создания расписания.
    =================== */

const form = document.getElementById('schedule-form');
const statusEl = document.getElementById('form-status');
const submitBtn = form.querySelector('[type="submit"]');

// Доступ к элементам через form.elements по атрибуту name
const nameInput = form.elements['scheduleName'];
const timeInput = form.elements['startTime'];
const periodInput = form.elements['period'];
const emailInput = form.elements.namedItem('email');

const inputs = [nameInput, timeInput, periodInput, emailInput];

/* --- Формирование текста ошибки для поля --- */
function getFieldError(input) {
    // Встроенные ограничения HTML5 через ValidityState
    if (input.validity.valueMissing) {
        return 'Поле обязательно для заполнения';
    }
    if (input.validity.typeMismatch) {
        return 'Неверный формат (например, email)';
    }
    if (input.validity.patternMismatch) {
        return input.title || 'Неверный формат';
    }
    if (input.validity.tooShort) {
        return `Минимум ${input.minLength} символов`;
    }
    if (input.validity.tooLong) {
        return `Максимум ${input.maxLength} символов`;
    }
    if (input.validity.rangeUnderflow) {
        return `Значение не меньше ${input.min}`;
    }
    if (input.validity.rangeOverflow) {
        return `Значение не больше ${input.max}`;
    }
    if (input.validity.stepMismatch) {
        return 'Значение должно быть целым числом';
    }

    return '';
}

/* --- Показ и снятие ошибки --- */
function showError(input, message) {
    const field = input.closest('.form-field');
    const errorEl = field.querySelector('.form-field__error');

    if (message) {
        field.classList.add('form-field--invalid');
        errorEl.textContent = message;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', errorEl.id);
    } else {
        field.classList.remove('form-field--invalid');
        errorEl.textContent = '';
        input.removeAttribute('aria-invalid');
        input.removeAttribute('aria-describedby');
    }
}

/* --- Проверка одного поля --- */
function validateField(input) {
    const message = getFieldError(input);
    showError(input, message);

    return message === '';
}

/* --- Проверка всей формы --- */
function validateForm() {
    return inputs.map(validateField).every(Boolean);
}

/* --- События валидации в реальном времени --- */
inputs.forEach((input) => {
    // input - при каждом изменении значения
    input.addEventListener('input', () => {
        // Пустое поле не подсвечиваем до начала ввода
        if (input.value === '') {
            showError(input, '');
            return;
        }
        validateField(input);
    });

    // change - после завершения ввода; для number/time срабатывает сразу
    input.addEventListener('change', () => {
        validateField(input);
    });

    // blur - проверка при уходе с поля
    input.addEventListener('blur', () => {
        validateField(input);
    });
});

/* --- Отправка формы --- */
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!validateForm() || !form.checkValidity()) {
        form.reportValidity();
        statusEl.textContent = 'Исправьте ошибки в форме';
        statusEl.className = 'form-status form-status--error';
        return;
    }

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    submitBtn.disabled = true;
    statusEl.textContent = 'Отправка...';
    statusEl.className = 'form-status';

    try {
        // Для демонстрации используется публичный тестовый эндпоинт;
        // в реальном проекте - собственный API
        const response = await fetch('https://httpbin.org/post', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const result = await response.json();
        console.log('Ответ сервера:', result);

        statusEl.textContent = 'Расписание успешно создано';
        statusEl.className = 'form-status form-status--success';
    } catch (error) {
        console.error('Ошибка отправки:', error);
        statusEl.textContent = `Ошибка отправки: ${error.message}`;
        statusEl.className = 'form-status form-status--error';
    } finally {
        submitBtn.disabled = false;
    }
});

/* --- Сброс формы --- */
form.addEventListener('reset', () => {
    inputs.forEach((input) => showError(input, ''));
    statusEl.textContent = '';
    statusEl.className = 'form-status';
});
