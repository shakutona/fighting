    /* =========================================================================
       v6.0.0 ストーリーモード（5大都市ステージ背景・全6キャラ4章シナリオ・ドット立ち絵会話・エンディング）
       ========================================================================= */
    const STORY = {
      active: 0,
      selCid: 5, // 初期フォーカスは新キャラ紅一点メリル
      cid: 5,
      stageIdx: 0,
      diff: 'normal', // easy: [2,3,3,4], normal: [3,4,5,6], hard: [5,6,7,8]
      stageBg: 'semba',
      dlgOpen: 0,
      dlgPhase: 'pre', // 'pre' | 'post'
      dlgLines: [],
      dlgIdx: 0,
      padPrevGo: 0,
      cleared: {}
    };
    try {
      const sc = JSON.parse(localStorage.getItem('fgt2d_story_clear') || '{}');
      if (sc && typeof sc === 'object') STORY.cleared = sc;
    } catch (e) { }
    function saveStoryClear() {
      try { localStorage.setItem('fgt2d_story_clear', JSON.stringify(STORY.cleared)); } catch (e) { }
    }

    const STORY_DIFF_LVS = {
      easy:   [2, 2, 3, 3, 4, 4],
      normal: [3, 4, 4, 5, 5, 6],
      hard:   [5, 6, 6, 7, 7, 8]
    };

    const STORY_ROUTES = {
      0: {
        sub: '兵器か、人間か——記憶なき青い銃口が選ぶ未来',
        synopsis: '中央政府の地下研究所（ノベム）で「タナヴェ・コア」の出力制御実験体として造られた生体兵器ニコラス。脱走した被検体ロベル抹殺の命を受け出撃するが、戦いの中で封じられた人間としての記憶が疼き始める。',
        epilogueTitle: '青い閃光、自らの意志で立つ',
        epilogue: '宿命の相手ロベルとの激闘の果て、ニコラスの胸に埋め込まれたタナヴェ・コア制御装置は砕け散った。\n政府からの強制命令コードは沈黙し、残ったのは初めて自分の意志で握り締めた拳の熱だけだった。\n「……思い出せなくてもいい。これからの記憶は、俺自身が刻む」\n鋼鉄都市の夜明けを背に、かつて兵器と呼ばれた青年は中心都市タナヴェの闇を照らす守護者として歩き出した。',
        stages: [
          {
            foe: 4, bg: 'gasta', place: '商業都市ガスタ・黄金大通り',
            pre: [
              [0, '「目標通過ルートを確認。ガスタの運び屋アベリル、政府機密データの輸送記録を照会する」'],
              [4, '「おいおい、ノベムの最新鋭サイボーグ様かよ！ 悪いが依頼人の荷物は誰にも渡さねえぜ！」'],
              [0, '「抵抗する場合は実力行使を許可されている。戦闘モードへ移行」']
            ],
            post: [
              [4, '「くっ、なんて精密な射撃だ……だがアンタの目、ただの機械じゃねえな。政府に飼われたままでいいのか？」'],
              [0, '「俺の目……？ ノイズ発生。思考回路をリセットし、次の追跡座標へ向かう」']
            ]
          },
          {
            foe: 3, bg: 'putem', place: '霧の武術都市プテム・崩れた石畳',
            pre: [
              [3, '「待て、青い鎧の男。貴様からタナヴェ・コアの忌まわしき脈動を感じる……師を奪った闇の一味か！」'],
              [0, '「認識違いだ、プテムの焔竜。俺の任務は脱走実験体の確保のみ。退かなければ撃ち抜く」'],
              [3, '「退かぬ！ その身に宿る力が正義か邪悪か、我が修羅の拳で確かめさせてもらう！」']
            ],
            post: [
              [3, '「……迷いのない真っ直ぐな気だ。貴様を縛る鎖、いつか己の拳で焼き切るがいい」'],
              [0, '「俺を縛る鎖……なぜだ、胸のコアが妙に熱い」']
            ]
          },
          {
            foe: 5, bg: 'semba', place: '宗教都市セムバ・大聖堂前広場',
            pre: [
              [5, '「止まりなさい、ニコラス・ストライフ。神聖なるタナヴェ・コアのエネルギーを人の身に宿すなど、許されざる禁忌です」'],
              [0, '「教会の最高戦力にして執行官シスター、メリル・ホープレイズ……。通称ザ・パニッシャー。その巨大な聖斧を軽々振り回すあたりお前も...」'],
              [5, '「断罪の罪斧で粛清します、手加減はできませんよ」']
            ],
            post: [
              [5, '「なんて哀しくも強い光……あなたは道具なんかじゃない。どうか、その心を見失わないで……」'],
              [0, '「教会はだれも救っちゃくれない、だがあんたは違うのかもな」']
            ]
          },
          {
            foe: 1, bg: 'tanave', place: '中心都市タナヴェ・中枢コア炉心前',
            pre: [
              [1, '「やっと来たか、ニコラス！！ 政府の犬になり下がって、俺たちスラムの仲間だった頃まで忘れたのかよ！」'],
              [0, '「ロベル・ルイーダ……お前の顔を見ると記憶領域に激しい痛みが走る。お前は一体、俺の何なんだ！」'],
              [1, '「言葉で分からねえなら、この拳で全部思い出させてやる！！ 来い、ダチよォッ！！」']
            ],
            post: [
              [0, '「……思い出したぞ、ロベル。あの日、俺はお前を逃がすために実験室に残ったんだな」'],
              [1, '「へっ、やっと昔の目に戻りやがったな！ さあ行こうぜニコラス、政府の連中に自由の挨拶を叩き込みにな！」']
            ]
          }
        ]
      },
      1: {
        sub: '砕けぬ鉄拳——洗脳の鎖を引き千切り、親友を奪還せよ',
        synopsis: 'スラム街から拉致され、ノベム地下研究所の人体実験でタナヴェ・コアの暴走熱量を肉体に宿したロベル。鋼の拘束具を引き千切って脱走した彼は、未だ政府に操られる親友ニコラスを救い出すため単身敵陣へ殴り込む！',
        epilogueTitle: '紅蓮の拳が拓く、スラムの青空',
        epilogue: 'ファイナル・ブレイカーの一撃が政府の洗脳制御システムを完全に粉砕し、ニコラスはついに自我を取り戻した。\n崩れ落ちる地下研究所から肩を組んで脱出した二人の前に、タナヴェの朝日が眩しく差し込む。\n「難しい理屈は知らねえ！ 誰かの自由を奪う奴は、政府だろうが神様だろうが俺が全部ぶっ飛ばす！」\n白いハチマキを風に靡かせ、ロベルの豪快な笑い声がスラムの街に響き渡った。',
        stages: [
          {
            foe: 4, bg: 'gasta', place: '商業都市ガスタ・裏路地市場',
            pre: [
              [1, '「おい運び屋！ ノベム研究所へ続く秘密地下ルートの地図を持ってるらしいな、貸してくれよ！」'],
              [4, '「いきなり怒鳴り込んできてタダで寄越せたぁいい度胸だ！ 欲しけりゃ俺のスピードを捕まえてみな！」']
            ],
            post: [
              [4, '「ははっ、すげえ馬力だ！ 気に入ったぜ脱走犯、地下ルートなら第3隔壁から直通だ。暴れてきな！」'],
              [1, '「サンキュな兄ちゃん！ 借りはいつか返すぜ！」']
            ]
          },
          {
            foe: 5, bg: 'semba', place: '宗教都市セムバ・巡礼の石橋',
            pre: [
              [5, '「お待ちなさい！ そのあふれるエネルギーから感じるこの力、ノベムから逃亡した実験体ロベル・ルイーダですね？」'],
              [1, '「だったらどうしたシスター！ 俺には助けなきゃならねえダチがいるんだ、邪魔すんじゃねえ！」'],
              [5, '「暴走すれば街ごと吹き飛ぶ危険な力……手遅れになる前に、この聖斧で眠らせてあげます！」']
            ],
            post: [
              [5, '「くっ……これほどのエネルギーを、友を想う心ひとつで抑え込んでいるというの……？」'],
              [1, '「その祈りってので誰かを救えるのかよ！」']
            ]
          },
          {
            foe: 2, bg: 'novem', place: '鋼鉄都市ノベム・地下研究所入口',
            pre: [
              [2, '「ククク……素晴らしい闘気だ。お前の燃え滾る魂、このノクス様が極上のコレクションに加えてやろう」'],
              [1, '「なんだテメエ、気色悪い笑い方しやがって！ 二度と笑えないようにしてやるぜ！」']
            ],
            post: [
              [2, '「チッ、熱すぎて闇の刃まで焦げ付くとはな……今回は退いてやる」'],
              [1, '「二度と面見せんな！ ……よし、この扉の奥にニコラスがいるはずだ！」']
            ]
          },
          {
            foe: 0, bg: 'novem', place: '鋼鉄都市ノベム・最深部コア制御室',
            pre: [
              [0, '「侵入者ロベル・ルイーダを確認。中央政府命令コード01に従い、直ちに排除する」'],
              [1, '「目を覚ませニコラス！！ そんな冷てえ仮面、俺の拳で木っ端微塵に叩き割ってやるぜェッ！！」']
            ],
            post: [
              [0, '「う、ぐぁ……制御バイザーが……ロベル、お前、本当に迎えに来たのか……」'],
              [1, '「当たり前だろバカ野郎！ 約束したじゃねえか、二人でスラムの連中腹一杯食わせるってな！」']
            ]
          }
        ]
      },
      2: {
        sub: '深淵の蒐集家——強者の魂を喰らい、神をも凌駕する闇へ',
        synopsis: 'かつてセムバ教会の異端審問官でありながら、禁断の「魂喰いの秘術」に魅入られ大司教を暗殺して離反したノクス。タナヴェ・コアに引き寄せられる強者たちの魂をすべて喰らい尽くすため、漆黒の刃が闇夜に舞う。',
        epilogueTitle: '月食の玉座で嗤う背教者',
        epilogue: '追手として差し向けられた聖斧の処刑シスター・メリルをも退け、ノクスは純度の高い闘気の残滓を愉しげに吸い込んだ。\n政府も、教会も、貴族も、彼にとっては極上の魂を育てる苗床に過ぎない。\n「ククク……もっと強くなれ、人間ども。熟れ切ったその魂を、最後にすべて俺が刈り取ってやる」\n紫紅のブーメランが夜空を切り裂き、背教の暗殺者はさらなる混沌を求めて霧の中へと消えた。',
        stages: [
          {
            foe: 4, bg: 'gasta', place: '商業都市ガスタ・夜の時計塔',
            pre: [
              [2, '「ガスタ最速の運び屋か……俊敏な魂というのは、切り刻むと実に心地よい音を奏でるんだ」'],
              [4, '「気味の悪い野郎だぜ。あいにく俺の命は超高額でね、アンタの手には負えないぜ！」']
            ],
            post: [
              [2, '「フン、風のように逃げるのだけは得意らしいな。前菜としては悪くない」']
            ]
          },
          {
            foe: 0, bg: 'novem', place: '鋼鉄都市ノベム・装甲列車デッキ',
            pre: [
              [0, '「セムバ教会のS級指名手配犯ノクス・ナイブス。ここで遭遇した以上、政府保安規定により拘束する」'],
              [2, '「造られた人形に魂があるのかどうか……その胸のタナヴェ・コアごと抉り出して確かめてやろう！」']
            ],
            post: [
              [2, '「ククッ、機械仕掛けの殻の奥に上質な苦悩が詰まっているじゃないか！」']
            ]
          },
          {
            foe: 3, bg: 'putem', place: '霧の武術都市プテム・焔竜道場跡',
            pre: [
              [3, '「貴様ァッ……ノクス・ナイブス！！ この紫の瘴気、忘れるものか！ 我が師の仇、ここで討つ！！」'],
              [2, '「ああ、あの老いぼれ武術家の弟子か。師匠の魂は実に美味だったぞ？ お前も隣に並べてやろう！」']
            ],
            post: [
              [3, '「ぐっ……怒りに呑まれ、拳が乱れたか……！」'],
              [2, '「憎悪をもっと燃やせ、焔竜！ まだ殺すには惜しい、極上の修羅に熟れるまで生かしておいてやる」']
            ]
          },
          {
            foe: 5, bg: 'semba', place: '宗教都市セムバ・月下の大聖堂',
            pre: [
              [5, '「そこまでです、背教者ノクス・ニーヴス！ 幾多の無辜の魂を奪った大罪、今宵この場で断罪します！」'],
              [2, '「ハハハ！ 教会が誇る最高位の処刑シスター、メリルちゃんじゃないか！ そんな鉄塊みたいな大斧を片手で振り回して、お淑やかなこった！」'],
              [5, '「戯言は聞きません。一撃で決めます」']
            ],
            post: [
              [5, '「くっ……紙一重で受け流すなんて……！」'],
              [2, '「殺意がたりねぇな……やはりお前の魂は最高だ、メリル。また遊びに来てやるよ、ククク……！」']
            ]
          }
        ]
      },
      3: {
        sub: '修羅の焔竜——師の仇を討ち、己の拳の真髄へ至る道',
        synopsis: '霧に包まれた武術都市プテムで「焔竜」の称号を継いだ若き格闘家セツナ。かつて道場を襲撃し師匠の魂を奪った背教の暗殺者ノクスを追って下山した彼は、激闘の果てに憎しみを超えた真の武の境地へ挑む。',
        epilogueTitle: '霧晴れるプテム、新しき焔の伝承',
        epilogue: '滅殺・天衝の極意が炸裂し、宿敵ノクスの闇の術式は紅蓮の闘気によって打ち破られた。\n奪われていた師の魂の欠片は温かな光となって天へ還り、セツナの拳から復讐の黒き濁りが消え去る。\n「師よ、見えました……怒りで振るう拳は修羅に堕ちるが、護るために燃やす焔は道を照らす」\n大数珠を胸に締め直し、若き焔竜は霧の晴れた故郷プテムの頂へと静かに帰還した。',
        stages: [
          {
            foe: 1, bg: 'tanave', place: '中心都市タナヴェ・下層スラム闘技場',
            pre: [
              [3, '「紫の外套を纏った暗殺者を追っている。ここを仕切る拳闘士よ、心当たりはないか」'],
              [1, '「あぁ？ いきなり道場破りみてえなツラで来やがって！ モノを尋ねるならまず拳で語りやがれ！」']
            ],
            post: [
              [1, '「痛ってて……いい拳してんじゃねえか！ 紫の陰気な野郎ならセムバの方へ向かうのを見たぜ」'],
              [3, '「感謝する。貴様の真っ直ぐな剛拳、見事だった」']
            ]
          },
          {
            foe: 0, bg: 'novem', place: '鋼鉄都市ノベム・検問ブリッジ',
            pre: [
              [0, '「これより先は政府警戒区域だ、プテムの武術家。武装解除して引き返せ」'],
              [3, '「我が身ひとつが武器ゆえ、外す武装など持たぬ。通してもらおう！」']
            ],
            post: [
              [0, '「生身の拳でプラズマ装甲を圧倒するとは……行け、お前の標的は政府の敵でもある」']
            ]
          },
          {
            foe: 5, bg: 'semba', place: '宗教都市セムバ・大聖堂回廊',
            pre: [
              [5, '「お待ちなさい、プテムの焔竜。あなたの纏う修羅の炎……復讐に身を焦がせば、あなた自身が悪鬼に堕ちてしまいます！」'],
              [3, '「教会のシスターか。ノクスを追っているのは貴様らも同じはず。覚悟の程を示し、道を譲ってもらう！」']
            ],
            post: [
              [5, '「激しい炎の中に、揺るぎない"なにか"がある……分かりました、ノクスは旧礼拝堂の地下に潜んでいます。どうかご武運を！」'],
              [3, '「忝い、シスター・メリル。必ずや邪悪を討ち果たそう」']
            ]
          },
          {
            foe: 2, bg: 'semba', place: '宗教都市セムバ・旧礼拝堂地下祭壇',
            pre: [
              [2, '「わざわざ冥土の土産になりに来たか、セツナ！ 師匠と同じく、俺の血肉にしてやろう！」'],
              [3, '「ノクス・ニーヴス！ 憎しみに呑まれた昨日の俺ではない……プテム奥義、滅殺・天衝！！」']
            ],
            post: [
              [2, '「ば、馬鹿な……殺気を消した無心の拳だと……！？ ぐぁぁぁッ！」'],
              [3, '「散れ、外道。……師匠、ようやく胸を張って道場へ帰れます」']
            ]
          }
        ]
      },
      4: {
        sub: '疾風の貴公子——腐敗した貴族街を駆け抜け、都市崩壊を阻止せよ',
        synopsis: '商業都市ガスタの名門貴族の跡取りだったが、スラムを搾取する一族の腐敗に反発して家督を捨てた音速の運び屋アベリル。ある極秘依頼の荷物から「貴族派と政府によるタナヴェ・コア暴走計画」を知った彼は、街を救うため風となる！',
        epilogueTitle: 'ガスタの黄金風、自由なる空へ',
        epilogue: 'コア暴走を引き起こす不正制御チップをすべて回収・破壊し、タナヴェ全土を巻き込む大惨事は未然に防がれた。\n表の歴史に彼の名が刻まれることはないが、スラムから貴族街まで今日も平和な風が吹き抜ける。\n「地位も名誉もいらねえよ。俺はこの街の風になって、好きな場所へ走るだけさ！」\nサングラスを粋に押し上げ、アベリル・ヴァーティゴは音速のソニックブームを残して摩天楼を駆け抜けた。',
        stages: [
          {
            foe: 1, bg: 'tanave', place: '中心都市タナヴェ・スラム高架下',
            pre: [
              [4, '「おっと、そこの赤ハチマキ！ アンタがノベムから持ち出したケース、暴走寸前のコア制御チップが入ってるぜ！」'],
              [1, '「なんだお前、貴族みたいなカッコしやがって！ 政府の追手なら容赦しねえぞ！」'],
              [4, '「元・貴族だよ！ 爆発したらスラムごと吹っ飛ぶんだ、大人しくそいつを預けな！」']
            ],
            post: [
              [1, '「マジでヤベえ爆弾だったのかよ……悪いな兄ちゃん、解除は任せたぜ！」'],
              [4, '「オーケー、1個目回収完了！ 残る黒幕のルートを辿るか！」']
            ]
          },
          {
            foe: 5, bg: 'semba', place: '宗教都市セムバ・鐘楼広場',
            pre: [
              [5, '「ガスタの運び屋アベリル・ゼファー。教会上層部から、あなたの持つ禁忌の触媒を押収せよと命じられています」'],
              [4, '「おっと美人のシスターさん、教会の上層部にも貴族と組んで私腹を肥やしてる奴が大勢いるぜ？ 真面目すぎるのも考えものだぜ」'],
              [5, '「教会の腐敗は私も承知しています……だからこそ、あなたの言葉が真実か、この聖斧で見極めます！」']
            ],
            post: [
              [5, '「……あなたの風には嘘がない。教会内部のルートは私が抑えます、先を急ぎなさい！」'],
              [4, '「話が早くて助かるぜ、シスター！ いい風向きになってきた！」']
            ]
          },
          {
            foe: 2, bg: 'gasta', place: '商業都市ガスタ・貴族院ペントハウス',
            pre: [
              [4, '「俺の古巣の貴族連中が雇った切り札ってのがアンタか、背教の暗殺者ノクス！」'],
              [2, '「金はどうでもいいが、威勢のいい小鳥の羽を毟るのは楽しそうでね……風ごと切り裂いてやる！」']
            ],
            post: [
              [4, '「悪いな、俺の残像を斬ってるようじゃ百年早いぜ！ さて、最後の送り先はタナヴェ中枢だ！」']
            ]
          },
          {
            foe: 0, bg: 'tanave', place: '中心都市タナヴェ・コア中央制御塔',
            pre: [
              [0, '「コア制御塔への不法侵入者を検知。アベリル・ゼファー、そのチップを政府へ返還しろ」'],
              [4, '「こいつを起動させたらタナヴェが火の海になる！ 政府の命令だろうが何だろうが、俺の風で止めてみせるぜ！」']
            ],
            post: [
              [0, '「……チップの危険信号を確認。お前の言った通り、不正な暴走コードが仕込まれていたか。礼を言う、運び屋」'],
              [4, '「へへっ、依頼達成だ！ 請求書は腐った貴族連中の金庫にツケとくとするかね！」']
            ]
          }
        ]
      },
      5: {
        sub: '【紅一点】祈りの聖書と断罪の大斧——腐敗と邪悪を斬り払う聖女',
        synopsis: '宗教都市セムバで「神の依り代」としてタナヴェ・コアを祀る敬虔なシスターであり、身の丈を超える巨大な聖斧を片手で軽々と振るう最高位の処刑執行官メリル。教会の名を汚し魂を弄ぶ背教者ノクスを断罪し、傷ついた人々を救う聖戦が始まる！',
        epilogueTitle: '薔薇窓の聖光、優しき断罪者の祈り',
        epilogue: 'ラスト・ジャッジメントの黄金の光が背教者ノクスの邪悪な瘴気を完全に浄化し、奪われた数多の魂は安らかな眠りへと還った。\nさらに彼女は教会内部で貴族や政府と癒着していた腐敗司教たちの罪状をも聖書に刻み、白日の下に晒した。\n巨大な聖斧を大聖堂の祭壇に立てかけ、金色の髪を揺らしてメリルは静かに両手を合わせる。\n「断罪の斧は、涙を拭う手が届かない時のためだけに……。どうか明日のタナヴェに、穏やかな光が満ちますように」',
        stages: [
          {
            foe: 4, bg: 'gasta', place: '商業都市ガスタ・大聖堂支部前',
            pre: [
              [5, '「ガスタの運び屋アベリルさんですね。背教者ノクスへ流れた闇の聖遺物リスト……開示していただきます」'],
              [4, '「うわっ、セムバ名物の怪力シスターかよ！ そんなデカい斧を片手で持って微笑まれると心臓に悪いぜ！」'],
              [5, '「ふふ、悔い改めるなら聖書の角で軽く叩くだけで済ませますよ。さあ、参ります！」']
            ],
            post: [
              [4, '「参った参った！ 見た目はお姫様なのにパワーが怪物級だぜ……ほらよ、奴の潜伏先リストだ、好きにしな！」'],
              [5, '「ありがとうございます。あなたに主の祝福と良き風があらんことを」']
            ]
          },
          {
            foe: 1, bg: 'tanave', place: '中心都市タナヴェ・境界スラム街',
            pre: [
              [1, '「おいシスター、教会はいつも祈るばっかりでスラムの連中に何してくれたってんだよ！」'],
              [5, '「……その通りですね。上層部の怠慢は私の恥でもあります。ですが今、あなたの体内で暴走しかけているコアの熱を鎮めさせてください！」'],
              [1, '「お節介焼くんじゃねえ！ 俺の拳が止まるもんなら止めてみやがれ！」']
            ],
            post: [
              [5, '「聖なる癒やしの光よ……これであなたの傷と熱も少しは落ち着くはずです」'],
              [1, '「お、おい、本当に痛みが引いたぞ……アンタ、そこらの偉そうな司教どもとは違うみたいだな」']
            ]
          },
          {
            foe: 0, bg: 'novem', place: '鋼鉄都市ノベム・中央装甲区画',
            pre: [
              [0, '「セムバ教会の特務執行官メリル・ホープレイズ。政府管轄区での武力行使は制約違反だ」'],
              [5, '「人の心にタナヴェ・コアを無理やり埋め込む非道こそ、神と人への冒涜です。あなたを縛る呪縛、私が断ち切ります！」']
            ],
            post: [
              [0, '「なんという癒しの光だ……バイザーの強制命令プロテクトに亀裂が入っただと……？」'],
              [5, '「あなたは兵器ではなく、心ある一人の人間です。どうかご自身の魂を大切になさってくださいね」']
            ]
          },
          {
            foe: 2, bg: 'semba', place: '宗教都市セムバ・薔薇窓の大聖堂',
            pre: [
              [2, '「ようこそ我が古巣の大聖堂へ、愛しのシスター・メリル！ 清廉潔白なお前が血塗られた処刑斧を振るう姿、実に滑稽で美しいぞ！」'],
              [5, '「ノクス・ニーヴス……かつて同じ聖堂で学んだあなたが、なぜこれほど多くの命を弄ぶのですか！」'],
              [2, '「神などいないと気づいたからさ！ 力がすべて、喰らう者こそが救済者だ！」'],
              [5, '「いいえ、祈りとは弱き者を護る決意そのものです！ セムバ最高執行官の名の下に——あなたの罪に、最後の審判を下します！！」']
            ],
            post: [
              [2, '「ぐ、ぁぁぁ……この眩しすぎる聖光……俺の集めた闇が、浄化されていく……！」'],
              [5, '「安らかに眠りなさい。……主よ、どうかすべての傷ついた魂に救済の光を」']
            ]
          }
        ]
      }
    };

    /* ---- 拡張章：各ルートの最終章直前に2章ずつ挿入（全6章化） ---- */
    const STORY_EXTRA_STAGES = {
      0: [
        {
          foe: 2, bg: 'novem', place: '鋼鉄都市ノベム・封鎖された旧実験棟',
          pre: [
            [2, '「ククク……見つけたぞ、タナヴェ・コアの器。お前の中の力、実に美味そうだ」'],
            [0, '「ノクス・ナイブス。ここは立入禁止区域だ。……待て、この棟のデータに俺の名前がある」'],
            [2, '「ならば知るがいい。お前が何者だったのかを。ただし俺に勝てたらの話だがな！」']
          ],
          post: [
            [2, '「ちっ……記録ごと持っていけ。その代わり、真実に潰されるなよ人形」'],
            [0, '「記録ファイル、被検体N-01。……これが、俺の最初の記憶か」']
          ]
        },
        {
          foe: 4, bg: 'tanave', place: '中心都市タナヴェ・地下輸送路',
          pre: [
            [4, '「よう、また会ったな！ 例の荷物、アンタのコアと同じ反応を出してるぜ」'],
            [0, '「運び屋アベリル。なぜ追ってきた。俺は政府の追跡者のはずだ」'],
            [4, '「顔つきが変わったからさ。迷ってる奴の背中は押したくなる性分でね——全力で走ってみな！」']
          ],
          post: [
            [4, '「いい走りだったぜ、ニコラス！ この先の隔壁コードは教えてやる、行ってこい！」'],
            [0, '「……感謝する。借りは、必ず返す」']
          ]
        }
      ],
      1: [
        {
          foe: 3, bg: 'putem', place: '霧の武術都市プテム・修行の滝',
          pre: [
            [3, '「その拳に宿る熱……ただの暴走ではないな。ロベル・ルイーダ、手合わせを願おう」'],
            [1, '「おっ、いいねえ！ 難しい話は抜きだ、拳で語り合おうぜ、焔竜！」']
          ],
          post: [
            [3, '「見事だ。力に呑まれず、友のために振るう拳……その心、忘れるな」'],
            [1, '「ありがとな、セツナ！ この熱、ぜってぇ仲間のために使うぜ！」']
          ]
        },
        {
          foe: 0, bg: 'tanave', place: '中心都市タナヴェ・封鎖された第七ゲート',
          pre: [
            [0, '「ロベル・ルイーダ。ここから先は通さない。……なぜお前を見ると、胸が痛む」'],
            [1, '「ニコラス！！ 生きてたんだな！ ……いや、まだ操られてんのか！」'],
            [0, '「命令コード実行。対象を排除する」']
          ],
          post: [
            [0, '「ぐっ……なぜ、お前の拳は温かい……？」'],
            [1, '「待ってろ、必ず目を覚まさせてやる。最深部で待ってな！」']
          ]
        }
      ],
      2: [
        {
          foe: 1, bg: 'tanave', place: '中心都市タナヴェ・下層スラム闘技場',
          pre: [
            [2, '「燃え盛る拳の持ち主、ロベル・ルイーダ。お前の魂は格別に熱いらしいな」'],
            [1, '「なんだテメエ！ 気味悪ぃ目で見やがって、スラムから出ていきな！」']
          ],
          post: [
            [2, '「熱い、熱いなァ！ 焼け焦げても美味な魂だ。いずれ頂きに来る」'],
            [1, '「二度と来んな変態野郎！」']
          ]
        },
        {
          foe: 4, bg: 'semba', place: '宗教都市セムバ・巡礼者の隠し通路',
          pre: [
            [4, '「待ちな、背教者。アンタの探してる聖遺物、運んだのは俺だぜ」'],
            [2, '「ほう、ならば話は早い。居場所を吐け、運び屋」'],
            [4, '「悪いが顧客の秘密は絶対でね。力ずくで聞いてみなッ！」']
          ],
          post: [
            [4, '「は、速ぇ……だが場所は教えねえぞ！」'],
            [2, '「構わん。お前の足跡をたどれば済むことだ。ククク……」']
          ]
        }
      ],
      3: [
        {
          foe: 4, bg: 'gasta', place: '商業都市ガスタ・夜の市場',
          pre: [
            [4, '「おっと、プテムの修行僧か。その殺気、街中じゃ迷惑だぜ？」'],
            [3, '「邪魔立てするな。私は師の仇を追っている。道を空けてもらおう」'],
            [4, '「急ぎなら送ってやるよ。ただし、俺に追いつけたらな！」']
          ],
          post: [
            [4, '「へっ、いい脚してるじゃねえか！ 紫の外套なら、あの塔に入ったぜ」'],
            [3, '「恩に着る、運び屋」']
          ]
        },
        {
          foe: 1, bg: 'novem', place: '鋼鉄都市ノベム・裏門倉庫',
          pre: [
            [1, '「また会ったな、セツナ！ ノクスの野郎なら俺もぶっ飛ばしてぇんだ。手を貸すぜ！」'],
            [3, '「気持ちはありがたいが、これは私の戦いだ。……覚悟があるなら、私の拳を受けてみよ」']
          ],
          post: [
            [1, '「わかった、お前の戦いだもんな。けど、困ったら呼べよ！」'],
            [3, '「……ああ。友の言葉、胸に刻んでおく」']
          ]
        }
      ],
      4: [
        {
          foe: 3, bg: 'putem', place: '霧の武術都市プテム・古き山道',
          pre: [
            [3, '「風の如く駆ける男よ。貴殿の荷には、不吉な気配が宿っている」'],
            [4, '「お、鋭いな武術家さん。実はこれ、街ひとつ吹っ飛ばせる代物でね。止めるために走ってるんだ」'],
            [3, '「ならばその覚悟、拳で確かめさせてもらおう！」']
          ],
          post: [
            [3, '「疑ってすまなかった。その風、悪しきものではない」'],
            [4, '「話がわかる人で助かったぜ！ 行ってくる！」']
          ]
        },
        {
          foe: 0, bg: 'novem', place: '鋼鉄都市ノベム・コア輸送列車',
          pre: [
            [0, '「アベリル・ゼファー。輸送中のコア制御チップに関する情報提供を求める」'],
            [4, '「ニコラスか。悪いが渡せねえ。お前の上の連中が、これで何をするつもりか知ってるからな」'],
            [0, '「……情報が不足している。直接確認する」']
          ],
          post: [
            [0, '「……確かに、この制御コードは異常だ。上層部の意図、再調査が必要か」'],
            [4, '「話が通じて助かるぜ。次に会う時は、味方だといいな！」']
          ]
        }
      ],
      5: [
        {
          foe: 3, bg: 'putem', place: '霧の武術都市プテム・巡礼の山門',
          pre: [
            [3, '「教会の聖女殿とお見受けする。貴殿の斧、人を救う刃か、裁く刃か」'],
            [5, '「どちらでもあります。ですが、迷える方を導く力でありたいと願っています」'],
            [3, '「……ならば、その信念、拳で確かめさせてもらおう！」']
          ],
          post: [
            [3, '「なんと真っ直ぐな。貴殿の信念、確かに受け取った」'],
            [5, '「あなたの拳にも、優しさがありました。ありがとうございます」']
          ]
        },
        {
          foe: 2, bg: 'gasta', place: '商業都市ガスタ・廃教会の地下',
          pre: [
            [2, '「また会ったなぁ、メリルちゃん。お前の聖書、今日こそ俺に貸してくれよ」'],
            [5, '「ノクス……！ あなたの罪、今度こそ終わらせます」'],
            [2, '「ククク、その光でどこまで抗えるか見せてもらおう！」']
          ],
          post: [
            [2, '「ちっ、光が眩しいぜ……だがまだ終わりじゃねえ。大聖堂で待つ」'],
            [5, '「逃がしません。必ず、あなたの魂を救ってみせます」']
          ]
        }
      ]
    };
    for (const k of Object.keys(STORY_EXTRA_STAGES)) {
      STORY_ROUTES[k].stages.splice(STORY_ROUTES[k].stages.length - 1, 0, ...STORY_EXTRA_STAGES[k]);
    }

    // 6: ミメシス・クローヴ（ネオ・サピエンス / 進化キャラ）全6章ストーリー
    STORY_ROUTES[6] = {
      sub: 'ノベム特別生体研究所 → ガスタ → プテム → セムバ → タナヴェ中枢',
      synopsis: '人体研究と模倣技術によって肉体を自在に再構築し、自らを「進化者（ネオ・サピエンス）」と称して旧人類を見下す天才科学者ミメシス・クローヴ。かつてニコラスとロベルを蝕んだ禁忌の人体実験の黒幕である彼は、タナヴェ・コアを支配する中央政府の「従順な懐刀」として各地の闘士たちの戦闘データを採取・模倣していく——それが政府上層部に都合よく使い潰される「道具」の役割であるという皮肉にも気づかぬまま。',
      epilogueTitle: '傲慢なる進化者と、飼い主の首輪',
      epilogue: '全闘士の肉体構造と戦闘技術を模倣し、ついに『完全進化』の臨床実証を終えたミメシス・クローヴ。\n「見たか旧人類ども……これぞ種としての到達点、ネオ・サピエンスの輝きだ！」\n\nだが、タナヴェ・コア最深部の通信端末から響いた中央政府最高評議会の声は、氷のように冷淡だった。\n『ご苦労だったな、ミメシス博士。貴様が命懸けで採取した模倣データと完全進化プロトコルは、すべて量産型コア兵器の制御網へ回収完了した。――試作品（サンプル）である貴様の自由行動権限は、ただいまをもって凍結する』\n\n首元の生体神経ポートに走る政府直轄の強制制御パルス。\n旧人類を「実験動物」と見下し、過去の被験者たちの尊厳を踏みにじり続けた自称・進化者は、皮肉にも自らが最も忠実に仕えた旧人類の権力者たちによって、最も都合のいい『使い捨ての実験道具』として檻の中へ繋ぎ止められたのだった。',
      stages: [
        {
          foe: 4, bg: 'gasta', place: '商業都市ガスタ・機密データ輸送路',
          pre: [
            [6, '「フフ……中央政府の機密データを嗅ぎ回るネズミがいると聞いて来てみれば、ガスタの疾風使いか」'],
            [4, '「その白衣と生体コア……てめえが政府の人体実験を主導してる主任科学者、ミメシス・クローヴだな！」'],
            [6, '「いかにも。旧人類（ホモ・サピエンス）の限界を超えた『進化者』と呼んでもらおう。貴様の高速神経データ、ありがたく採取させてもらうぞ」']
          ],
          post: [
            [4, '「くそっ……俺の動きと技をその場で模倣しやがったのか……！？」'],
            [6, '「悪くない脚力だ。だが旧人類の神経系ではその程度が限界だな。サンプル採取完了だ」']
          ]
        },
        {
          foe: 3, bg: 'putem', place: '霧の武術都市プテム・古流道場跡',
          pre: [
            [3, '「止まれ、白衣の男。貴様の肉体から漂う気配……幾人もの武芸者の型を無理やり継ぎ接ぎした、歪な邪気だな」'],
            [6, '「邪気だと？ 愚かな。何十年も鍛錬に費やす旧人類の非効率な武術を、私の生体模倣技術なら数秒で再現・最適化できるのだよ」'],
            [3, '「魂なき模倣が本物の修羅に届くかどうか……この拳で骨の髄まで教えてやる！」']
          ],
          post: [
            [3, '「ぐっ……型だけでは飽き足らず、踏み込みの間合いまで写し取るとは……何という怪物だ」'],
            [6, '「言ったはずだ、旧人類の鍛錬など過去の遺物に過ぎんと。政府への良質な報告書が書けそうだ」']
          ]
        },
        {
          foe: 5, bg: 'semba', place: '宗教都市セムバ・大聖堂前広場',
          pre: [
            [5, '「ノベム生体研究所のミメシス博士……！ 政府の命で罪なき人々を実験台にしたあなたの所業、神も私も決して許しません！」'],
            [6, '「神だと？ ククク、タナヴェ・コアという物理エネルギーの塊に祈りを捧げる教会こそ滑稽の極みだ」'],
            [6, '「政府はコアを正しく管理しているに過ぎん。その大斧の膂力と治癒波形も、私の進化の糧となれ！」']
          ],
          post: [
            [5, '「そんな……祈りの治癒波長まで生体回路で模倣するなんて……でも、あなたの瞳はまるで鎖に繋がれた囚人のようです」'],
            [6, '「戯言を。私は中央政府に認められた唯一無二の進化者だ！ 道具に使われているのは貴様ら旧人類の方だよ」']
          ]
        },
        {
          foe: 2, bg: 'tanave', place: '中心都市タナヴェ・下層スラム路地',
          pre: [
            [2, '「へえ、あんたが噂の『進化者』先生かい。他人の技を盗んで自分のものにするなんざ、俺と趣味が似てるじゃねえか」'],
            [6, '「下賤なスラムの盗賊と一緒にするな。貴様の空間歪曲とブーメラン制御も、すべて分子レベルで解析済みだ」'],
            [2, '「ハッ、お高くとまりやがって！ 政府の飼い犬がどれだけ吠えられるか試してやるよ！」']
          ],
          post: [
            [2, '「ちっ、厄介な野郎だ……だが気づいてねえのか？ お前の胸のコア、政府本庁へデータを吸い上げられてるだけだぜ」'],
            [6, '「黙れ。中央政府と私は対等な協力関係にある……貴様のようなならず者の離間工作など通用せん！」']
          ]
        },
        {
          foe: 1, bg: 'novem', place: '鋼鉄都市ノベム・旧第七人体実験棟',
          pre: [
            [1, '「……絶対に忘れねえぞ、その冷たい目と声。俺たちを実験槽に閉じ込め、仲間を壊した張本人……ミメシス・クローヴ！！」'],
            [6, '「おお、被験体ロベル・ルイーダか！ 逃亡した時は惜しい失敗作を失ったと思ったが、これほど強靭な肉体に仕上がっていようとは！」'],
            [1, '「ふざけるな！！ 俺たちはてめえの実験材料じゃねえ！ 仲間の恨み、この拳で全部叩き込んでやる！！」']
          ],
          post: [
            [1, '「ぐあああっ……！ なぜだ……俺たちの苦しみを何とも思わねえのか、てめえは……！」'],
            [6, '「実験動物に謝罪する科学者がどこにいる？ 感謝しろロベル、貴様の筋肉出力データは私の『完全進化』の礎になったのだ！」']
          ]
        },
        {
          foe: 0, bg: 'tanave', place: '中心都市タナヴェ・タナヴェ・コア制御中枢',
          pre: [
            [0, '「……そこまでだ、ミメシス主任。あなたが主導した非人道的な人体実験の全記録、そしてコア私物化の証拠を確認した」'],
            [6, '「ニコラス・ストライフ……私の最高傑作にして、政府の忠実な治安維持兵だった貴様が、創造主たる私に銃口を向けるか！」'],
            [0, '「俺は実験体でも人形でもない。ロベルたちの過去と、これ以上の犠牲を止めるため――ここであなたを拘束する！」'],
            [6, '「笑わせるな旧人類！ 中央政府の威光とタナヴェ・コアの力を宿した『完全進化』で、被験体の分際を思い知らせてやろう！！」']
          ],
          post: [
            [0, '「くっ……あらゆる戦闘技術を1人の肉体で再現するとは……だが、上層部からの通信を見ろ、ミメシス！」'],
            [6, '「フハハハ！ 見たか評議会！ 被験体どもをすべて鎮圧し、完全進化の実証は成功したぞ！ さあ、私に新時代の支配権を――なに……？ 権限凍結、だと……？」']
          ]
        }
      ]
    };

    // 5大都市のストーリー専用ステージ背景描画（オンライン対戦に影響せず世界観を彩る）
    function drawStoryStageBg() {
      if (!STORY.active) return false;
      const bg = STORY.stageBg || 'semba';
      X.save();
      if (bg === 'semba') {
        // 宗教都市セムバ：荘厳な大聖堂・ゴシック石柱・薔薇窓ステンドグラス・黄金の燭台床
        const sky = X.createLinearGradient(0, 0, 0, G);
        sky.addColorStop(0, '#13162b');
        sky.addColorStop(0.6, '#202442');
        sky.addColorStop(1, '#2d2846');
        X.fillStyle = sky; X.fillRect(-W, -120, W * 3, G + 120);
        // 中央の巨大薔薇窓ステンドグラス
        const rx = W / 2, ry = 132, rr = 66;
        const glow = X.createRadialGradient(rx, ry, 8, rx, ry, rr * 1.6);
        glow.addColorStop(0, 'rgba(242,201,76,0.26)');
        glow.addColorStop(1, 'rgba(242,201,76,0)');
        X.fillStyle = glow; X.beginPath(); X.arc(rx, ry, rr * 1.6, 0, 7); X.fill();
        const sCols = ['rgba(242,201,76,0.28)', 'rgba(96,165,250,0.25)', 'rgba(244,63,94,0.24)', 'rgba(167,243,208,0.22)'];
        for (let i = 0; i < 12; i++) {
          X.fillStyle = sCols[i % 4];
          X.beginPath(); X.moveTo(rx, ry); X.arc(rx, ry, rr, i * Math.PI / 6, (i + 1) * Math.PI / 6); X.closePath(); X.fill();
        }
        X.strokeStyle = 'rgba(242,201,76,0.48)'; X.lineWidth = 2.5;
        X.beginPath(); X.arc(rx, ry, rr, 0, 7); X.stroke();
        X.beginPath(); X.arc(rx, ry, rr * 0.55, 0, 7); X.stroke();
        // ゴシック列柱とアーチ窓
        for (let px = 48; px < W; px += 136) {
          if (Math.abs(px - W / 2) < 60) continue;
          X.fillStyle = '#181b30';
          X.fillRect(px - 14, 52, 28, G - 52);
          X.strokeStyle = 'rgba(242,201,76,0.22)'; X.lineWidth = 1;
          X.strokeRect(px - 14, 52, 28, G - 52);
        }
        // 大理石チェッカーフロア＋金ライン
        X.fillStyle = '#25263c'; X.fillRect(-W, G, W * 3, 260);
        X.fillStyle = 'rgba(242,201,76,0.38)'; X.fillRect(-W, G, W * 3, 2.5);
      } else if (bg === 'novem') {
        // 鋼鉄都市ノベム：重工業サイバー装甲壁・シアン冷却パイプ・警告ストライプ床
        const sky = X.createLinearGradient(0, 0, 0, G);
        sky.addColorStop(0, '#0a121e');
        sky.addColorStop(1, '#16253a');
        X.fillStyle = sky; X.fillRect(-W, -120, W * 3, G + 120);
        // 背面のタナヴェ・コア冷却エネルギータンク
        for (let tx = 90; tx < W; tx += 150) {
          X.fillStyle = '#0f1b2b'; X.fillRect(tx - 24, 68, 48, G - 68);
          const pAlpha = 0.22 + 0.08 * Math.sin(FR * 0.08 + tx);
          X.fillStyle = `rgba(100,235,255,${pAlpha.toFixed(3)})`;
          X.fillRect(tx - 14, 82, 28, G - 94);
          X.strokeStyle = '#33527a'; X.lineWidth = 1.5; X.strokeRect(tx - 24, 68, 48, G - 68);
        }
        X.fillStyle = '#1b2434'; X.fillRect(-W, G, W * 3, 260);
        X.fillStyle = '#38bdf8'; X.fillRect(-W, G, W * 3, 2);
      } else if (bg === 'putem') {
        // 武術都市プテム：朱色の月・険しい山岳シルエット・立ち込める白霧と古道場の石畳
        const sky = X.createLinearGradient(0, 0, 0, G);
        sky.addColorStop(0, '#1c1218');
        sky.addColorStop(0.65, '#2e1d24');
        sky.addColorStop(1, '#3b2b32');
        X.fillStyle = sky; X.fillRect(-W, -120, W * 3, G + 120);
        // 朧月
        X.fillStyle = 'rgba(255,146,43,0.26)';
        X.beginPath(); X.arc(470, 108, 44, 0, 7); X.fill();
        // 連なる山並みと道場屋根シルエット
        X.fillStyle = '#181218';
        X.beginPath();
        X.moveTo(0, G); X.lineTo(0, 190); X.lineTo(130, 132); X.lineTo(250, 200);
        X.lineTo(380, 142); X.lineTo(520, 195); X.lineTo(W, 150); X.lineTo(W, G);
        X.closePath(); X.fill();
        // 流れる霧
        const mistOff = (FR * 0.35) % W;
        X.fillStyle = 'rgba(226,232,240,0.08)';
        X.fillRect(mistOff - W, G - 48, W * 2, 34);
        X.fillStyle = '#292226'; X.fillRect(-W, G, W * 3, 260);
        X.fillStyle = 'rgba(255,150,46,0.32)'; X.fillRect(-W, G, W * 3, 2);
      } else if (bg === 'gasta') {
        // 商業都市ガスタ：エメラルド＆ゴールドの煌びやかな貴族摩天楼・時計塔アーチ
        const sky = X.createLinearGradient(0, 0, 0, G);
        sky.addColorStop(0, '#0c1c1a');
        sky.addColorStop(0.7, '#14302b');
        sky.addColorStop(1, '#243c32');
        X.fillStyle = sky; X.fillRect(-W, -120, W * 3, G + 120);
        // 黄金の摩天楼シルエットと窓灯り
        const blds = [[30, 110, 64], [115, 84, 72], [210, 130, 58], [370, 92, 76], [470, 118, 62], [552, 78, 68]];
        for (const [bx, by, bw] of blds) {
          X.fillStyle = '#102220'; X.fillRect(bx, by, bw, G - by);
          X.strokeStyle = 'rgba(255,224,71,0.30)'; X.lineWidth = 1; X.strokeRect(bx, by, bw, G - by);
          X.fillStyle = 'rgba(255,224,71,0.28)';
          for (let wy = by + 14; wy < G - 18; wy += 22) {
            X.fillRect(bx + 10, wy, 8, 10);
            if (bw > 50) X.fillRect(bx + bw - 18, wy, 8, 10);
          }
        }
        X.fillStyle = '#1d2b29'; X.fillRect(-W, G, W * 3, 260);
        X.fillStyle = '#ffe047'; X.fillRect(-W, G, W * 3, 2);
      } else {
        // 中心都市タナヴェ：巨大タナヴェ・コア中央エネルギータワーとスラム／中枢の明暗
        const sky = X.createLinearGradient(0, 0, 0, G);
        sky.addColorStop(0, '#0b0f1d');
        sky.addColorStop(0.6, '#162038');
        sky.addColorStop(1, '#241c34');
        X.fillStyle = sky; X.fillRect(-W, -120, W * 3, G + 120);
        // 中央に聳えるタナヴェ・コア光の柱
        const coreG = X.createLinearGradient(W / 2 - 42, 0, W / 2 + 42, 0);
        coreG.addColorStop(0, 'rgba(100,235,255,0)');
        coreG.addColorStop(0.5, `rgba(100,235,255,${(0.24 + 0.07 * Math.sin(FR * 0.1)).toFixed(3)})`);
        coreG.addColorStop(1, 'rgba(100,235,255,0)');
        X.fillStyle = coreG; X.fillRect(W / 2 - 44, 0, 88, G);
        X.strokeStyle = 'rgba(111,227,255,0.45)'; X.lineWidth = 2;
        X.beginPath(); X.arc(W / 2, 148, 38 + Math.sin(FR * 0.08) * 3, 0, 7); X.stroke();
        X.fillStyle = '#202436'; X.fillRect(-W, G, W * 3, 260);
        X.fillStyle = '#64ebff'; X.fillRect(-W, G, W * 3, 2.2);
      }
      X.restore();
      return true;
    }

    // PixelFighter を使って会話ウィンドウ用の2倍拡大ドット絵バストアップをリアルタイム描画
    function renderStoryPortrait(canvasId, cid, isRight, isTalking) {
      const cv = $(canvasId);
      if (!cv) return;
      const cx = cv.getContext('2d');
      cx.clearRect(0, 0, cv.width, cv.height);
      const cCol = (CHARS[cid] && CHARS[cid].col) || '#ffd34d';
      const cImg = typeof getCutinImg === 'function' ? getCutinImg(cid) : null;

      if (cImg) {
        const iw = cImg.naturalWidth, ih = cImg.naturalHeight;
        const sh = ih * 0.78;
        const sx = Math.max(0, (iw - sh) * 0.5);
        const sy = ih * 0.05;
        cx.save();
        cx.imageSmoothingEnabled = false;
        cx.drawImage(cImg, sx, sy, sh, sh, 0, 0, cv.width, cv.height);
        if (!isTalking) {
          cx.fillStyle = 'rgba(7, 9, 18, 0.44)';
          cx.fillRect(0, 0, cv.width, cv.height);
        }
        cx.strokeStyle = isTalking ? cCol : 'rgba(148, 163, 184, 0.35)';
        cx.lineWidth = isTalking ? 2.5 : 1.2;
        cx.strokeRect(1, 1, cv.width - 2, cv.height - 2);
        cx.restore();
      } else {
        if (typeof CUTIN_IMGS !== 'undefined' && CUTIN_IMGS[cid] && !CUTIN_IMGS[cid]._storyHooked) {
          CUTIN_IMGS[cid]._storyHooked = 1;
          CUTIN_IMGS[cid].addEventListener('load', () => {
            if (STORY.dlgOpen) renderStoryDialogueStep();
          }, { once: true });
        }
        const bgG = cx.createLinearGradient(0, 0, 0, cv.height);
        bgG.addColorStop(0, '#161b2e');
        bgG.addColorStop(1, '#0d101c');
        cx.fillStyle = bgG;
        cx.fillRect(0, 0, cv.width, cv.height);
        const rg = cx.createRadialGradient(56, 58, 6, 56, 58, 54);
        rg.addColorStop(0, rgbaStr(cCol, isTalking ? 0.36 : 0.16));
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        cx.fillStyle = rg;
        cx.fillRect(0, 0, cv.width, cv.height);

        const dummy = mk(0, cid);
        if (isTalking) { dummy.s = 'i'; }
        const po = getPose(dummy);
        const rVis = resolveVis(getVisSlot(isRight ? 2 : 1, cid), cid, false);
        cx.save();
        cx.translate(56, 182);
        cx.scale(isRight ? -2 : 2, 2);
        cx.imageSmoothingEnabled = false;
        drawTricksterStockOrbs(cx, dummy, po, true);
        drawFighterGraphic(cx, dummy, po, rVis, rVis.color, true);
        cx.restore();
      }

      cv.classList.toggle('talk', !!isTalking);
      cv.classList.toggle('dim', !isTalking);
    }

    function openStoryModal() {
      for (const id of ['tb', 'trn', 'vs1', 'neoModal', 'onl', 'ml', 'cl', 'visModal', 'rankModal', 'fbModal', 'tutModal', 'storyEndModal']) {
        const el = $(id); if (el) el.classList.remove('open');
      }
      syncStoryModal();
      $('storyModal').classList.add('open');
    }

    function syncStoryModal() {
      const grid = $('storyCharGrid');
      const det = $('storySelDetail');
      const cntEl = $('storyClearCount');
      const abortBtn = $('storyAbortBtn');
      if (!grid || !det) return;

      let clearN = 0;
      for (let i = 0; i < CHARS.length; i++) if (STORY.cleared[i]) clearN++;
      if (cntEl) cntEl.textContent = `クリア状況：${clearN} / ${CHARS.length} 人${clearN === CHARS.length ? ' 👑 全制覇！' : ''}`;
      if (abortBtn) abortBtn.style.display = STORY.active ? 'inline-block' : 'none';

      document.querySelectorAll('#storyDiffRow .vbtn').forEach(b => {
        b.classList.toggle('sel', b.dataset.sdiff === STORY.diff);
      });

      grid.innerHTML = CHARS.map((c, idx) => {
        const isSel = idx === STORY.selCid;
        const isClr = !!STORY.cleared[idx];
        const heroineTag = idx === 6
          ? '<span class="story-tag" style="background:rgba(0,229,255,.22);color:#7df9ff;border:1px solid #00e5ff">🧬 新キャラ</span>'
          : idx === 5
            ? '<span class="story-tag" style="background:rgba(242,201,76,.22);color:#ffe066;border:1px solid #f2c94c">★聖斧</span>'
            : '';
        const clrTag = isClr ? '<span class="story-tag" style="background:rgba(56,217,169,.2);color:#38d9a9;border:1px solid #38d9a9">✅ CLEAR</span>' : '';
        const imgUrl = (typeof CUTIN_URLS !== 'undefined' && CUTIN_URLS[idx]) ? CUTIN_URLS[idx] : '';
        const thumbHtml = imgUrl
          ? `<img src="${imgUrl}" alt="${escHtml(c.fullName || c.name)}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px;margin-bottom:5px;image-rendering:pixelated;border:1px solid ${isSel ? c.col : '#2d3348'};display:block">`
          : '';
        return `<div class="story-card${isSel ? ' sel' : ''}" data-scid="${idx}">
          ${thumbHtml}
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;flex-wrap:wrap">
            <b style="color:${c.col};font-size:13.5px">${escHtml(c.fullName || c.name)}</b>
            <div>${heroineTag}${clrTag}</div>
          </div>
          <div style="font-size:11px;color:#ffd34d">${escHtml(c.title || '')} ／ ${escHtml(c.name)}</div>
          <div style="font-size:10.5px;color:#9ba3be">拠点：${escHtml(c.city || '')} ｜ 陣営：${escHtml(c.faction || '')}</div>
        </div>`;
      }).join('');

      grid.querySelectorAll('.story-card').forEach(card => {
        card.addEventListener('pointerdown', () => {
          STORY.selCid = Number(card.dataset.scid) || 0;
          se('chg');
          syncStoryModal();
        });
      });

      const sc = CHARS[STORY.selCid] || CHARS[0];
      const rt = STORY_ROUTES[STORY.selCid] || STORY_ROUTES[0];
      const foeNames = rt.stages.map((s, idx) => `第${idx + 1}章:${CHARS[s.foe].fullName ? CHARS[s.foe].fullName.split('・')[0] : CHARS[s.foe].name}`).join(' → ');
      const selImgUrl = (typeof CUTIN_URLS !== 'undefined' && CUTIN_URLS[STORY.selCid]) ? CUTIN_URLS[STORY.selCid] : '';
      det.innerHTML = `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          ${selImgUrl ? `<img src="${selImgUrl}" alt="${escHtml(sc.fullName || sc.name)}" style="width:152px;aspect-ratio:16/9;object-fit:cover;border-radius:7px;image-rendering:pixelated;border:1.5px solid ${sc.col};flex-shrink:0">` : ''}
          <div style="flex:1;min-width:210px">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">
              <b style="font-size:14px;color:${sc.col}">【${escHtml(sc.title || sc.name)}】${escHtml(sc.fullName || sc.name)}</b>
              <span style="font-size:11px;color:#ffd34d">${escHtml(rt.sub)}</span>
            </div>
            <div style="color:#d8dee9;margin-bottom:6px">${escHtml(rt.synopsis)}</div>
            <div style="font-size:11px;color:#6fe3ff"><b>対戦ルート：</b>${escHtml(foeNames)}</div>
            ${STORY.selCid === NEO_CID ? `<div style="margin-top:6px;font-size:11px;color:#7df9ff">🧬 <b>現在の模倣構成：</b>${escHtml(formatNeoSummary(getNeoSlotCfg(1), false))} <button type="button" class="vbtn" id="storyNeoEditBtn" style="margin-left:6px;border-color:#00e5ff;color:#7df9ff">🧬 構成変更</button></div>` : ''}
          </div>
        </div>`;
      const snBtn = $('storyNeoEditBtn');
      if (snBtn && typeof openNeoModal === 'function') {
        snBtn.addEventListener('pointerdown', e => {
          e.stopPropagation();
          openNeoModal(1, () => syncStoryModal());
        });
      }

      const startBtn = $('storyStartBtn');
      if (startBtn) {
        startBtn.textContent = `📖 ${sc.fullName || sc.name} のストーリーを開始！（全${rt.stages.length}章）`;
      }
    }

    function startStoryRoute(cid) {
      const beginRoute = () => {
        if (TUT.active) stopTutorial(1);
        if (NET.active || NET.peer || NET.ws) stopNetMatch();
        STORY.active = 1;
        STORY.cid = cid;
        STORY.stageIdx = 0;
        STORY.dlgOpen = 0;
        STORY.foeNeoCfg = null;
        NET.myCid = cid;
        $('storyModal').classList.remove('open');
        $('storyEndModal').classList.remove('open');
        launchStoryStage(0);
      };
      if (cid === NEO_CID && typeof openNeoModal === 'function') {
        openNeoModal(1, beginRoute);
        return;
      }
      beginRoute();
    }

    function launchStoryStage(idx) {
      const rt = STORY_ROUTES[STORY.cid];
      const stg = rt.stages[idx];
      STORY.stageIdx = idx;
      STORY.stageBg = stg.bg || 'semba';
      STORY.foeNeoCfg = stg.foeNeoCfg || null;
      const lvs = STORY_DIFF_LVS[STORY.diff] || STORY_DIFF_LVS.normal;
      LOCAL_VS.modeAuto = 0;
      LOCAL_VS.vsCpu = 1;
      LOCAL_VS.cpuLv = lvs[Math.min(idx, lvs.length - 1)] || 4;
      LOCAL_VS.c2Rand = 0;
      LOCAL_VS.c2 = stg.foe;
      NET.myCid = STORY.cid;

      startLocalVs({ forceCpu: true, keepStory: true });
      openStoryDialogue('pre', stg.pre);
    }

    function openStoryDialogue(phase, lines) {
      if (!lines || !lines.length) {
        STORY.dlgOpen = 0;
        $('storyDlgOverlay').classList.remove('open');
        return;
      }
      STORY.dlgOpen = 1;
      STORY.dlgPhase = phase;
      STORY.dlgLines = lines;
      STORY.dlgIdx = 0;
      STORY.padPrevGo = 1;
      clearInp(LOC); clearInp(I); clearInp(CI);
      renderStoryDialogueStep();
      $('storyDlgOverlay').classList.add('open');
    }

    function renderStoryDialogueStep() {
      const rt = STORY_ROUTES[STORY.cid];
      const stg = rt.stages[STORY.stageIdx];
      const line = STORY.dlgLines[STORY.dlgIdx];
      if (!line) return;
      const speakerCid = line[0];
      const text = line[1];
      const spkChar = CHARS[speakerCid] || CHARS[0];
      const isHeroTalking = (speakerCid === STORY.cid);

      $('sdlgStageBadge').textContent = `CHAPTER ${STORY.stageIdx + 1} / ${STORY_ROUTES[STORY.cid].stages.length} ${STORY.dlgPhase === 'post' ? '— AFTER BATTLE' : ''}`;
      $('sdlgPlaceTxt').textContent = stg.place;
      $('sdlgSpeaker').textContent = spkChar.fullName || spkChar.name;
      $('sdlgSpeaker').style.color = spkChar.col || '#ffd34d';
      $('sdlgRole').textContent = `${spkChar.title || ''}（${spkChar.city || ''}）`;
      $('sdlgStepIdx').textContent = `${STORY.dlgIdx + 1} / ${STORY.dlgLines.length}`;
      $('sdlgText').textContent = text;

      renderStoryPortrait('sdlgPortL', STORY.cid, false, isHeroTalking);
      renderStoryPortrait('sdlgPortR', stg.foe, true, !isHeroTalking);
    }

    function advanceStoryDlg() {
      if (!STORY.dlgOpen) return;
      se('chg');
      STORY.dlgIdx++;
      if (STORY.dlgIdx < STORY.dlgLines.length) {
        renderStoryDialogueStep();
      } else {
        finishStoryDlg();
      }
    }

    function finishStoryDlg() {
      if (!STORY.dlgOpen) return;
      STORY.dlgOpen = 0;
      $('storyDlgOverlay').classList.remove('open');
      clearInp(LOC); clearInp(I); clearInp(CI);
      if (STORY.dlgPhase === 'pre') {
        round();
        const stg = STORY_ROUTES[STORY.cid].stages[STORY.stageIdx];
        pop(P, `第${STORY.stageIdx + 1}章：${stg.place}`);
      } else {
        if (STORY.stageIdx + 1 < STORY_ROUTES[STORY.cid].stages.length) {
          launchStoryStage(STORY.stageIdx + 1);
        } else {
          showStoryEnding();
        }
      }
    }

    function onStoryPrimaryAction() {
      if (!STORY.active) return;
      $('resOverlay').classList.remove('open');
      const wonMatch = rw[0] >= TUNE.roundsToWin;
      const stg = STORY_ROUTES[STORY.cid].stages[STORY.stageIdx];
      if (wonMatch) {
        openStoryDialogue('post', stg.post);
      } else {
        startLocal2PRematch();
        pop(P, 'コンティニュー！');
      }
    }

    function showStoryEnding() {
      const cid = STORY.cid;
      STORY.cleared[cid] = 1;
      saveStoryClear();
      stopStoryMode(1);

      const c = CHARS[cid];
      const rt = STORY_ROUTES[cid];
      $('storyEndTitle').textContent = `【${c.fullName || c.name}】${rt.epilogueTitle}`;
      $('storyEndTitle').style.color = c.col || '#ffd34d';
      $('storyEndBody').innerHTML = escHtml(rt.epilogue).replace(/\n/g, '<br>');

      let clearN = 0;
      for (let i = 0; i < CHARS.length; i++) if (STORY.cleared[i]) clearN++;
      $('storyEndUnlock').textContent = clearN >= CHARS.length
        ? `👑 全${CHARS.length}キャラクターのストーリーを完全制覇しました！（クリア済: ${clearN}/${CHARS.length}）`
        : `✅ ${c.fullName || c.name} ルートクリア！（クリア済: ${clearN} / ${CHARS.length} 人）`;

      const cv = $('storyEndCanvas');
      if (cv) {
        const cx = cv.getContext('2d');
        cx.clearRect(0, 0, cv.width, cv.height);
        const cImg = typeof getCutinImg === 'function' ? getCutinImg(cid) : null;
        if (cImg) {
          const iw = cImg.naturalWidth, ih = cImg.naturalHeight;
          const sw = iw * 0.92;
          const sh = Math.min(ih * 0.88, sw * (cv.height / cv.width));
          const sx = (iw - sw) * 0.5;
          const sy = Math.max(ih * 0.04, (ih - sh) * 0.30);
          cx.save();
          cx.imageSmoothingEnabled = false;
          cx.drawImage(cImg, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
          const btmG = cx.createLinearGradient(0, cv.height - 34, 0, cv.height);
          btmG.addColorStop(0, 'rgba(10, 12, 22, 0)');
          btmG.addColorStop(1, 'rgba(10, 12, 22, 0.82)');
          cx.fillStyle = btmG;
          cx.fillRect(0, cv.height - 34, cv.width, 34);
          cx.restore();
        } else {
          const grd = cx.createLinearGradient(0, 0, 0, cv.height);
          grd.addColorStop(0, '#12172a');
          grd.addColorStop(0.75, '#222844');
          grd.addColorStop(1, '#181c2e');
          cx.fillStyle = grd; cx.fillRect(0, 0, cv.width, cv.height);
          const halo = cx.createRadialGradient(180, 68, 8, 180, 68, 110);
          halo.addColorStop(0, rgbaStr(c.col, 0.42));
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          cx.fillStyle = halo; cx.fillRect(0, 0, cv.width, cv.height);
          cx.fillStyle = 'rgba(242,201,76,0.35)'; cx.fillRect(0, 112, cv.width, 2);

          const dummy = mk(0, cid);
          const po = getPose(dummy);
          const rVis = resolveVis(getVisSlot(1, cid), cid, false);
          cx.save();
          cx.translate(180, 112);
          cx.scale(1.25, 1.25);
          cx.imageSmoothingEnabled = false;
          drawTricksterStockOrbs(cx, dummy, po, true);
          drawFighterGraphic(cx, dummy, po, rVis, rVis.color, true);
          cx.restore();
        }

        cx.fillStyle = '#ffd34d';
        cx.font = 'bold 11px system-ui';
        cx.textAlign = 'right';
        cx.fillText(`FIN — ${c.city || 'TANAVE'}`, cv.width - 10, 123);
      }

      resetTrainingPos(1);
      updateModeUI();
      $('storyEndModal').classList.add('open');
      se('ko');
    }

    function stopStoryMode(silent) {
      STORY.active = 0;
      STORY.dlgOpen = 0;
      const sd = $('storyDlgOverlay'); if (sd) sd.classList.remove('open');
      if (LOCAL_VS.active) {
        LOCAL_VS.active = 0;
        LOCAL_VS.resLockT = 0;
      }
      const ro = $('resOverlay'); if (ro) ro.classList.remove('open');
      if (!silent) {
        resetTrainingPos(1);
        updateModeUI('ストーリーモードを終了しました（トレーニングモード）');
      }
    }

    function pollStoryDlgPad() {
      const pads = getConnectedPads();
      if (!pads.length) { STORY.padPrevGo = 0; return; }
      const btns = pads[0].buttons || [];
      const goNow = !!((btns[PAD_MAP.P] && btns[PAD_MAP.P].pressed) || (btns[0] && btns[0].pressed) || (btns[9] && btns[9].pressed));
      if (goNow && !STORY.padPrevGo) advanceStoryDlg();
      STORY.padPrevGo = goNow ? 1 : 0;
    }

    function pollStoryResultPad() {
      if (LOCAL_VS.resLockT > 0) return;
      const pads = getConnectedPads();
      if (!pads.length) { STORY.padPrevGo = 0; return; }
      const btns = pads[0].buttons || [];
      const goNow = !!((btns[PAD_MAP.P] && btns[PAD_MAP.P].pressed) || (btns[0] && btns[0].pressed) || (btns[9] && btns[9].pressed));
      if (goNow && !STORY.padPrevGo) onStoryPrimaryAction();
      STORY.padPrevGo = goNow ? 1 : 0;
    }

    if ($('bStoryBtn')) $('bStoryBtn').addEventListener('pointerdown', e => { e.stopPropagation(); openStoryModal(); });
    if ($('bStoryMenu')) $('bStoryMenu').addEventListener('pointerdown', openStoryModal);
    if ($('storyCloseBtn')) $('storyCloseBtn').addEventListener('pointerdown', () => $('storyModal').classList.remove('open'));
    if ($('storyStartBtn')) $('storyStartBtn').addEventListener('pointerdown', () => startStoryRoute(STORY.selCid));
    if ($('storyAbortBtn')) $('storyAbortBtn').addEventListener('pointerdown', () => { $('storyModal').classList.remove('open'); stopStoryMode(0); });
    document.querySelectorAll('#storyDiffRow .vbtn').forEach(btn => {
      btn.addEventListener('pointerdown', () => {
        STORY.diff = btn.dataset.sdiff || 'normal';
        se('chg');
        syncStoryModal();
      });
    });
    if ($('sdlgNextBtn')) $('sdlgNextBtn').addEventListener('pointerdown', e => { e.stopPropagation(); advanceStoryDlg(); });
    if ($('sdlgSkipBtn')) $('sdlgSkipBtn').addEventListener('pointerdown', e => { e.stopPropagation(); finishStoryDlg(); });
    if ($('storyDlgOverlay')) $('storyDlgOverlay').addEventListener('pointerdown', () => advanceStoryDlg());
    if ($('storyEndSelectBtn')) $('storyEndSelectBtn').addEventListener('pointerdown', () => { $('storyEndModal').classList.remove('open'); openStoryModal(); });
    if ($('storyEndTrnBtn')) $('storyEndTrnBtn').addEventListener('pointerdown', () => { $('storyEndModal').classList.remove('open'); });

    setChars();
    resetTrainingPos(1);
    updateModeUI();
    requestAnimationFrame(loop);

    try {
      const usp = new URLSearchParams(location.search);
      const autoMode = usp.get('auto');
      const isArcade = usp.get('arcade') === '1';
      if (isArcade) {
        setArcadeMode(1);
        if (FM_VIS) toggleFrameMeter();
      }
      if (autoMode === 'local') {
        setTimeout(() => startCableQuickMatch(), 150);
      } else if (autoMode === 'net') {
        setTimeout(() => startNetQuickMatch(), 150);
      } else if (isArcade) {
        setTimeout(() => startLocal2P(), 120);
      } else {
        setTimeout(() => connectPresenceSilently(), 400);
      }
    } catch (e) { }
