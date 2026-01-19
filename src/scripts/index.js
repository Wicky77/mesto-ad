import { createCardElement } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { enableValidation, clearValidation } from "./components/validation.js";
import {
  getUserInfo,
  getCardList,
  setUserInfo,
  updateUserAvatar,
  addNewCard,
  deleteCard as deleteCardFromServer,
  changeLikeCardStatus
} from "./components/api.js";


const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

enableValidation(validationSettings);

const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

let cardToDelete = null;
let cardElementToDelete = null;

const usersStatsModalWindow = document.querySelector(".popup_type_info");
const usersStatsModalInfoList = document.querySelector(".popup-info__definitions-list");

// НОВАЯ КОНСТАНТА ДЛЯ КНОПКИ УДАЛЕНИЯ
const confirmDeleteButton = document.querySelector("#confirm-delete-button");

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const handleProfileFormSubmit = (evt) => {
  evt.preventDefault();
  const button = evt.submitter;
  const originalText = button.textContent;
  
  button.textContent = 'Сохранение...';
  button.disabled = true;

  setUserInfo({ name: profileTitleInput.value, about: profileDescriptionInput.value })
    .then(userData => {
      profileTitle.textContent = userData.name;
      profileDescription.textContent = userData.about;
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
      closeModalWindow(profileFormModalWindow);
    })
    .catch(err => console.error(err))
    .finally(() => {
      button.textContent = originalText;
      button.disabled = false;
    });
};

const handleAvatarFromSubmit = (evt) => {
  evt.preventDefault();
  const button = evt.submitter;
  const originalText = button.textContent;
  
  button.textContent = 'Сохранение...';
  button.disabled = true;

  updateUserAvatar(avatarInput.value)
    .then(userData => {
      profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
      closeModalWindow(avatarFormModalWindow);
    })
    .catch(err => console.error(err))
    .finally(() => {
      button.textContent = originalText;
      button.disabled = false;
    });
};

const handleCardFormSubmit = (evt) => {
  evt.preventDefault();
  const button = evt.submitter;
  const originalText = button.textContent;
  
  button.textContent = 'Создание...';
  button.disabled = true;

  addNewCard({ name: cardNameInput.value, link: cardLinkInput.value })
    .then(cardData => {
      placesWrap.prepend(
        createCardElement(
          cardData,
          window.userId,
          {
            onPreviewPicture: handlePreviewPicture,
            onLikeIcon: (cardData, likeButton, likeCount) => {
              if (likeButton.disabled) return;
              const isLiked = likeButton.classList.contains('card__like-button_is-active');
              likeButton.disabled = true;
              
              changeLikeCardStatus(cardData._id, isLiked)
                .then(updatedCard => {
                  likeCount.textContent = updatedCard.likes.length;
                  likeButton.classList.toggle('card__like-button_is-active');
                })
                .catch(err => console.error('Ошибка лайка:', err))
                .finally(() => {
                  likeButton.disabled = false;
                });
            },
            onDeleteCard: (cardData, cardElement) => {
              cardToDelete = cardData;
              cardElementToDelete = cardElement;
              openModalWindow(document.querySelector("#popup-remove-card"));
            }
          }
        )
      );
      closeModalWindow(cardFormModalWindow);
      evt.target.reset();
    })
    .catch(err => console.error(err))
    .finally(() => {
      button.textContent = originalText;
      button.disabled = false;
    });
};

// НОВЫЙ ОБРАБОТЧИК УДАЛЕНИЯ
const handleConfirmDelete = () => {
  if (!confirmDeleteButton) return;
  
  const button = confirmDeleteButton;
  const originalText = button.textContent;
  button.textContent = 'Удаление...';
  button.disabled = true;

  deleteCardFromServer(cardToDelete._id)
    .then(() => {
      cardElementToDelete.remove();
      closeModalWindow(document.querySelector("#popup-remove-card"));
    })
    .catch(err => console.error('Ошибка удаления:', err))
    .finally(() => {
      button.textContent = originalText;
      button.disabled = false;
    });
};

profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFromSubmit);

// ПОДКЛЮЧЕНИЕ ОБРАБОТЧИКА
if (confirmDeleteButton) {
  confirmDeleteButton.addEventListener("click", handleConfirmDelete);
}

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  openModalWindow(cardFormModalWindow);
});

Promise.all([getCardList(), getUserInfo()])
  .then(([cards, userData]) => {
    profileTitle.textContent = userData.name;
    profileDescription.textContent = userData.about;
    profileAvatar.style.backgroundImage = `url(${userData.avatar})`;
    window.userId = userData._id;

    cards.forEach(cardData => {
      placesWrap.append(
        createCardElement(
          cardData,
          userData._id,
          {
            onPreviewPicture: handlePreviewPicture,
            onLikeIcon: (cardData, likeButton, likeCount) => {
              if (likeButton.disabled) return;
              const isLiked = likeButton.classList.contains('card__like-button_is-active');
              likeButton.disabled = true;
              
              changeLikeCardStatus(cardData._id, isLiked)
                .then(updatedCard => {
                  likeCount.textContent = updatedCard.likes.length;
                  likeButton.classList.toggle('card__like-button_is-active');
                })
                .catch(err => console.error('Ошибка лайка:', err))
                .finally(() => {
                  likeButton.disabled = false;
                });
            },
            onDeleteCard: (cardData, cardElement) => {
              cardToDelete = cardData;
              cardElementToDelete = cardElement;
              openModalWindow(document.querySelector("#popup-remove-card"));
            }
          }
        )
      );
    });
  })
  .catch(err => console.error('Ошибка загрузки:', err));

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("ru-RU", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
};

const createInfoString = (term, description) => {
  const template = document.querySelector('#popup-info-definition-template').content.cloneNode(true);
  template.querySelector('.popup-info__definition-term').textContent = term;
  template.querySelector('.popup-info__definition-description').textContent = description;
  return template;
};

const handleLogoClick = () => {
  getCardList()
    .then(cards => {
      const list = usersStatsModalInfoList;
      list.innerHTML = '';

      if (cards.length === 0) {
        list.append(createInfoString("Нет данных", ""));
        openModalWindow(usersStatsModalWindow);
        return;
      }

      cards.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      list.append(createInfoString("Всего карточек:", cards.length.toString()));
      list.append(createInfoString("Первая создана:", formatDate(new Date(cards[cards.length - 1].createdAt))));
      list.append(createInfoString("Последняя создана:", formatDate(new Date(cards[0].createdAt))));

      const uniqueUsers = {};
      cards.forEach(card => {
        const userId = card.owner._id;
        if (!uniqueUsers[userId]) {
          uniqueUsers[userId] = { name: card.owner.name, count: 0 };
        }
        uniqueUsers[userId].count++;
      });

      const totalUsers = Object.keys(uniqueUsers).length;
      list.append(createInfoString("Всего пользователей:", totalUsers.toString()));

      const maxCards = Math.max(...Object.values(uniqueUsers).map(u => u.count));
      list.append(createInfoString("Максимум карточек от одного:", maxCards.toString()));

      openModalWindow(usersStatsModalWindow);
    })
    .catch(err => console.error('Ошибка статистики:', err));
};

document.querySelector('.logo').addEventListener('click', handleLogoClick);

const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});