export default function TermsOfUse() {
    return (
        <article aria-label="HHAB 利用規約" className="space-y-4 px-4 pb-5 text-sm leading-relaxed">
            <section>
                <h3 className="font-bold">利用目的</h3>
                <p>本規約は、個人の家計を記録・確認するサービス「HHAB」の利用に適用されます。ご自身が利用する権限のある情報を入力してください。</p>
            </section>
            <section>
                <h3 className="font-bold">アカウントの管理</h3>
                <p>パスワードは第三者と共有せず、共用端末では利用後にログアウトしてください。他の利用者のアカウント・記録への無断アクセス、サービスの運営を妨げる行為は禁止します。</p>
            </section>
            <section>
                <h3 className="font-bold">レシートと記録</h3>
                <p>レシートには第三者の個人情報やカード番号が写らないようにしてください。支出を保存する前に、日付・金額・分類をご確認ください。集計には登録された記録が使われます。</p>
            </section>
            <section>
                <h3 className="font-bold">端末に保存される設定</h3>
                <p>テーマ、プロフィールアイコン、カテゴリの表示名は、利用中のブラウザに保存されます。ブラウザのサイトデータを消去すると、これらの設定は初期値に戻ります。</p>
            </section>
            <section>
                <h3 className="font-bold">利用の終了</h3>
                <p>アカウントを削除する場合は、プロフィールの「セキュリティと退会」から手続きできます。削除前に、必要な記録をお手元に控えてください。</p>
            </section>
        </article>
    );
}
