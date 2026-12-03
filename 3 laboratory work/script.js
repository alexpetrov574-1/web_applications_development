// Получение элементов DOM
const htmlInput = document.getElementById("htmlInput");
const renderBtn = document.getElementById("renderBtn");
const treeBox = document.getElementById("tree");
const errorMsg = document.getElementById("errorMsg");

// Обработчик кнопки «Отобразить DOM»
renderBtn.addEventListener("click", () => {
  errorMsg.textContent = "";
  treeBox.innerHTML = "";

  const raw = htmlInput.value;

  // 1. Проверка: поле не пустое
  if (!raw.trim()) {
    showError("Ошибка: не введены данные.");
    return;
  }

  // 2. Парсим HTML через DOMParser
  const parser = new DOMParser();
  let doc;
  try {
    doc = parser.parseFromString(raw, "text/html");
  } catch (e) {
    showError("Ошибка: не удалось разобрать разметку.");
    return;
  }

  // 3. Корень дерева — сам документ (HTML → HEAD, BODY)
  const root = doc.documentElement;
  if (!root) {
    showError("Ошибка: не найдено ни одного узла.");
    return;
  }

  // 4. Проверка: есть ли в документе значимые узлы
  //    (пустые HTML/HEAD/BODY за содержимое не считаем)
  if (!hasMeaningfulContent(root)) {
    showError("Ошибка: нет узлов для отображения.");
    return;
  }

  // 5. Строим дерево
  const rootUl = document.createElement("ul");
  const rootLi = buildNode(root);
  if (!rootLi) {
    showError("Ошибка: нет узлов для отображения.");
    return;
  }
  rootUl.appendChild(rootLi);

  treeBox.appendChild(rootUl);
});

// Проверка наличия значимых узлов (элемент, текст, комментарий)
function hasMeaningfulContent(node) {
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      if (child.data.trim()) return true;
      continue;
    }

    if (child.nodeType === Node.COMMENT_NODE) {
      return true;
    }

    if (child.nodeType === Node.ELEMENT_NODE) {
      // Пустые HEAD и BODY — только обёртки документа, их не учитываем
      const isWrapper =
        child === node.ownerDocument.head || child === node.ownerDocument.body;
      if (isWrapper && !hasMeaningfulContent(child)) continue;
      return true;
    }
  }
  return false;
}

// Рекурсивная сборка узла
function buildNode(node) {
  // 1) Элемент (тег) — отображаем заглавными буквами
  if (node.nodeType === Node.ELEMENT_NODE) {
    const li = document.createElement("li");
    const tagSpan = document.createElement("span");
    tagSpan.className = "node-tag";
    tagSpan.textContent = node.tagName.toUpperCase();
    li.appendChild(tagSpan);

    // Рекурсивно обрабатываем детей
    appendChildren(li, node);
    return li;
  }

  // 2) Текстовый узел
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.data;
    // Пропускаем узлы, состоящие только из пробелов/переносов
    if (!text.trim()) return null;

    const li = document.createElement("li");
    li.className = "leaf";
    const span = document.createElement("span");
    span.className = "node-text";
    span.textContent = "#text " + text.trim();
    li.appendChild(span);
    return li;
  }

  // 3) Комментарий
  if (node.nodeType === Node.COMMENT_NODE) {
    const li = document.createElement("li");
    li.className = "leaf";
    const span = document.createElement("span");
    span.className = "node-comment";
    span.textContent = "#comment " + node.data.trim();
    li.appendChild(span);
    return li;
  }

  // Остальные типы узлов — игнорируем
  return null;
}

// Добавление детей в <li> через вложенный <ul>
function appendChildren(parentLi, parentNode) {
  if (!parentNode.childNodes.length) return false;

  const ul = document.createElement("ul");
  let added = 0;
  for (const child of parentNode.childNodes) {
    const childLi = buildNode(child);
    if (childLi) {
      ul.appendChild(childLi);
      added++;
    }
  }

  if (added > 0) {
    parentLi.appendChild(ul);
    return true;
  }
  return false;
}

// Вывод ошибки
function showError(msg) {
  errorMsg.textContent = msg;
}
