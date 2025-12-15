export function showInputError(formElement, inputElement, errorMessage, config) {
  const errorElement = formElement.querySelector(`#${inputElement.name}-error`);
  if (errorElement) {
    inputElement.classList.add(config.inputErrorClass);
    errorElement.textContent = errorMessage;
    errorElement.classList.add(config.errorClass);
  }
}

export function hideInputError(formElement, inputElement, config) {
  const errorElement = formElement.querySelector(`#${inputElement.name}-error`);
  if (errorElement) {
    inputElement.classList.remove(config.inputErrorClass);
    errorElement.classList.remove(config.errorClass);
    errorElement.textContent = '';
  }
}

function checkInputValidity(formElement, inputElement, config) {
  let errorMessage = '';

  if (!inputElement.validity.valid) {
    if (inputElement.validity.patternMismatch && inputElement.dataset.errorMessage) {
      errorMessage = inputElement.dataset.errorMessage;
    } else {
      errorMessage = inputElement.validationMessage;
    }
    showInputError(formElement, inputElement, errorMessage, config);
  } else {
    hideInputError(formElement, inputElement, config);
  }
}

function hasInvalidInput(inputList) {
  return inputList.some(input => !input.validity.valid);
}

function disableSubmitButton(formElement, config) {
  const button = formElement.querySelector(config.submitButtonSelector);
  if (button) {
    button.disabled = true;
    button.classList.add(config.inactiveButtonClass);
  }
}

function enableSubmitButton(formElement, config) {
  const button = formElement.querySelector(config.submitButtonSelector);
  if (button) {
    button.disabled = false;
    button.classList.remove(config.inactiveButtonClass);
  }
}

function toggleButtonState(formElement, inputList, config) {
  if (hasInvalidInput(inputList)) {
    disableSubmitButton(formElement, config);
  } else {
    enableSubmitButton(formElement, config);
  }
}

function setEventListeners(formElement, config) {
  const inputList = Array.from(formElement.querySelectorAll(config.inputSelector));
  disableSubmitButton(formElement, config);
  inputList.forEach(input => {
    input.addEventListener('input', () => {
      checkInputValidity(formElement, input, config);
      toggleButtonState(formElement, inputList, config);
    });
  });
}

export function clearValidation(formElement, config) {
  const inputList = Array.from(formElement.querySelectorAll(config.inputSelector));
  inputList.forEach(input => {
    hideInputError(formElement, input, config);
  });
  disableSubmitButton(formElement, config);
}

export function enableValidation(config) {
  const formList = Array.from(document.querySelectorAll(config.formSelector));
  formList.forEach(form => {
    setEventListeners(form, config);
  });
}