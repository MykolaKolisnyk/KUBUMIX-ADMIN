// Пошук балансу, нарахування і списання кубкоїнів з ідемпотентним ключем запиту.
const gameLanguage="uk";const formatKubcoins255=n=>Number(n).toLocaleString("uk-UA");
  const tr = (en, uk) => uk;
  const el = (tag, cls = '', txt = '') => {
    const n = document.createElement(tag);
    n.className = cls || 'gift' + tag[0].toUpperCase() + tag.slice(1);
    n.textContent = txt;
    return n;
  };
  const button = (label, fn, cls = '') => {
    const b = el('button', cls, label);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const art = (cls = 'giftArt', src = 'assets/gifts/standard.webp') => {
    const img = el('img', cls);
    img.src = src;
    img.alt = '';
    img.draggable = false;
    return img;
  };
  const account = () => window.accountService;
  const err = (e) =>
    ({
      stock_limit: tr(
        'Not enough inventory space. Use some equipment and try again',
        'Недостатньо місця в запасі. Використайте частину спорядження та спробуйте ще раз'
      ),
      invalid_equipment: tr('Check equipment quantities', 'Перевірте кількість спорядження'),
      update_required: tr('Update the game to claim this gift', 'Оновіть гру, щоб отримати подарунок'),
      invalid_gift: tr(
        'Check the title, description and amount',
        'Перевірте назву, опис і кількість кубкоїнів'
      ),
      invalid_period: tr(
        'The end must be later than the start and the current time',
        'Дата завершення має бути пізнішою за початок і поточний час'
      ),
      invalid_recipient: tr('Enter a valid player ID', 'Вкажіть коректний ID гравця'),
      recipient_not_found: tr('No player with this ID exists', 'Гравця з таким ID не знайдено'),
      unavailable_gift: tr('This gift is no longer available', 'Цей подарунок більше недоступний'),
      forbidden: tr('Access denied', 'Доступ заборонено'),
      unauthorized: tr('Sign in again', 'Увійдіть в акаунт повторно'),
      unavailable: tr('Gift server is unavailable', 'Сервер подарунків недоступний'),
      invalid_request: tr(
        'Gift server is outdated or request is invalid',
        'Сервер подарунків застарів або запит некоректний'
      )
    })[e?.message] || tr('Request failed. Please try again', 'Не вдалося виконати запит. Спробуйте ще раз');
  // Підпис і поле вводу в одному доступному елементі.
  const field=(label,input)=>{const n=el('label','adminGiftField');n.append(el('span','adminFieldLabel',label),input);return n;};
  window.renderAdminCoins = async (pane) => {
    pane.replaceChildren(
      el('h3', 'adminGiftListTitle', tr('Manage Kubcoins by player ID', 'Керування кубкоїнами за ID'))
    );
    const form = el('form', 'adminGiftForm adminCoinForm255'),
      id = el('input', 'ui-gifts-id-input'),
      amount = el('input', 'ui-gifts-amount-input'),
      msg = el('p', 'adminNotice'),
      result = el('div', 'adminCoinBalance255'),
      label = el('small', '', tr('Player balance', 'Баланс гравця')),
      value = el('strong', '', '—'),
      exact = el('small', 'adminCoinExact255', ''),
      wallet = el('div', 'adminCoinValue255');
    form.noValidate = true;
    id.inputMode = amount.inputMode = 'numeric';
    id.placeholder = tr('Enter player ID', 'Введіть ID гравця');
    amount.placeholder = tr('Enter amount', 'Введіть кількість');
    amount.value = '10';
    id.autocomplete = amount.autocomplete = 'off';
    wallet.append(art('giftCoin', 'assets/ui/kubcoin.webp'), value);
    result.append(label, wallet, exact);
    const actions = el('div', 'adminCoinActions255'),
      grant = button(tr('Grant Kubcoins', 'Нарахувати кубкоїни'), () => change(false), 'adminPrimary'),
      deduct = button(tr('Deduct Kubcoins', 'Списати кубкоїни'), () => change(true), 'adminDanger'),
      refresh = button(tr('Find player', 'Знайти гравця'), () => lookup(), 'adminCoinSearch255'),
      search = el('div', 'adminCoinSearchRow255');
    search.append(field(tr('Player ID', 'ID гравця'), id), refresh);
    actions.append(grant, deduct);
    form.append(search, result, field(tr('Amount', 'Кількість кубкоїнів'), amount), actions, msg);
    pane.append(form);
    let target = null,
      balance = null,
      seq = 0,
      timer = null,
      busy = false,
      request = null;
    const numeric = (v) =>
      /^[1-9][0-9]*$/.test(v.trim()) && Number.isSafeInteger(Number(v)) ? Number(v) : null;
    const enable = () => {
      grant.disabled = deduct.disabled = busy || target === null || numeric(id.value) !== target;
      refresh.disabled = busy;
      id.disabled = amount.disabled = busy;
    };
    const show = (n) => {
      balance = n;
      value.textContent = formatKubcoins255(n);
      exact.textContent =
        n >= 1000
          ? tr('Exact balance: ', 'Точний баланс: ') +
            n.toLocaleString(gameLanguage === 'uk' ? 'uk-UA' : gameLanguage === 'en' ? 'en-US' : gameLanguage)
          : '';
    };
    const problem = (e) =>
      ({
        insufficient_funds: tr('The player does not have enough Kubcoins', 'Недостатньо кубкоїнів у гравця'),
        invalid_amount: tr('Enter a positive whole number', 'Введіть ціле додатне число'),
        balance_too_large: tr(
          'The balance exceeds the supported numeric range',
          'Баланс перевищує технічний діапазон чисел'
        )
      })[e?.message] || err(e);
    // Шукає гравця та показує його актуальний баланс перед операцією.
    async function lookup() {
      clearTimeout(timer);
      if (busy) return;
      const t = numeric(id.value),
        n = ++seq;
      target = null;
      balance = null;
      value.textContent = '—';
      exact.textContent = '';
      enable();
      if (!t) {
        msg.textContent = id.value.trim() ? tr('Enter a valid player ID', 'Введіть дійсний ID гравця') : '';
        return;
      }
      window.gameLoading.inline(msg, tr('Loading balance', 'Завантаження балансу'));
      try {
        const r = await account().shop({ action: 'gift_admin_balance', recipient_player_id: t });
        if (n !== seq || numeric(id.value) !== t || !pane.isConnected) return;
        if (!Number.isSafeInteger(r.balance)) throw Error('invalid_balance');
        target = t;
        show(r.balance);
        msg.textContent = '';
      } catch (e) {
        if (n === seq) msg.textContent = problem(e);
      } finally {
        if (n === seq) enable();
      }
    }
    // Виконує підтверджене нарахування або списання; remove обирає напрям операції.
    async function change(remove) {
      const t = numeric(id.value),
        count = numeric(amount.value);
      if (busy || t === null || t !== target) return;
      if (count === null) {
        msg.textContent = tr('Enter a positive whole number', 'Введіть ціле додатне число');
        amount.focus();
        return;
      }
      if (remove && count > balance) {
        msg.dataset.kind = 'funds';
        msg.textContent = tr('The player does not have enough Kubcoins', 'Недостатньо кубкоїнів у гравця');
        return;
      }
      busy = true;
      enable();
      const action = remove ? 'gift_admin_deduct' : 'gift_admin_grant',
        signature = JSON.stringify([action, t, count]);
      try {
        window.gameLoading.inline(msg, remove
          ? tr('Deducting Kubcoins', 'Списання кубкоїнів')
          : tr('Granting Kubcoins', 'Нарахування кубкоїнів'));
        if (!request || request.signature !== signature) request = { signature, key: crypto.randomUUID() };
        const r = await account().shop({
          action,
          recipient_player_id: t,
          amount: count,
          request_id: request.key
        });
        if (!Number.isSafeInteger(r.balance)) throw Error('invalid_balance');
        request = null;
        show(r.balance);
        msg.dataset.kind = 'success';
        msg.textContent = remove
          ? tr('Kubcoins deducted', 'Кубкоїни списано')
          : tr('Kubcoins granted', 'Кубкоїни нараховано');
        
      } catch (e) {
        msg.textContent = problem(e);
        msg.dataset.kind = 'error';
      } finally {
        busy = false;
        enable();
      }
    }
    id.oninput = () => {
      seq++;
      target = null;
      balance = null;
      value.textContent = '—';
      exact.textContent = '';
      msg.textContent = '';
      enable();
      clearTimeout(timer);
      timer = setTimeout(lookup, 350);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      lookup();
    };
    enable();
  };

export const render = window.renderAdminCoins;
