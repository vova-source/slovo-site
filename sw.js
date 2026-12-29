'use strict';
const version='slovo-va399edb6b1d412',base=self.registration.scope;
const url=path=>new URL(path,base).href;
// The release build fills in hashes for static application files. A source checkout has no manifest.
const resources={"academy/algebra.js":"158beeba3572866fbfafdab46bb2586141e0adb60d8c1a77b205100eee3b78fa","academy/analysis.js":"54ceaeffbcde5e735600f4859e2e096b0f7c08b106675fdc35b5c75fc4f3d011","academy/bridge.js":"0c2ecd8c69dabd8949750c62276adeeb2d8c2a3f0fce7b715d36ddf791d3ae09","academy/core.js":"6b24413b4e436b94df518c7ca09e057ecb99d68f19d8117665d1a30ab786b7f4","academy/courses.js":"a3ab3b4ea74981729f09060b28470f4aaf2ca9aee9a76f0a2e4211eea55f35b0","academy/dimensions.js":"d5da91de0b52274fcbfbf495344e08b80817bdc30368301f991289cc86f926d6","academy/drills.js":"6f497726ea99d5bdd2356dc62b6ec57cfbd5b10f7a52d907386c087a13fe55e6","academy/essay.js":"d6b5bfb1cba1c905d3039b0fb4e041b4b04b6facb1fcf12b3335164db5c911c4","academy/exams.js":"292b5831572c31c27cb593165b22de5caf1a3789123f246a1aaac2127eced08a","academy/experiments.js":"3b6fec65c0328dedb1534c0503ee4b3e00eaec4bf442516f6f9eaca66c8dc5bf","academy/export.js":"fea29a3815d95dce157c0cc022e0be553092467b8e98de1a8eb3d5c7e727f664","academy/forecast.js":"57f068d1b34f7ad61ebcc539123301dc6b7ed639063fe5ec0b7d25862870f522","academy/lab-guide.js":"bd50bbc7f80c18728cad33afe46cb1e7efbdbf9a4f7ca18427e0ca59963123e8","academy/labs.js":"510c3e65de4725b6e31e30688cd38571e1e538e445adb3db662f773af7c5b172","academy/library.js":"de8e148acf58e4cfb2d7133368f0e2b7373c1f181953260803ea806ec7041642","academy/load.js":"0bc96f0f2983f2bbe0bc267e5ea6cab73fd589738437b13cb0c521ffc809e9ec","academy/math-course.js":"47a143e566b6ad21e2cd9d055b1c3bf776e14691ced954cc039328c8edde1d39","academy/math-tools.js":"b85a60a5ae93e7a26306b7fa3cc3e893e3d3363795537ebe7a01bdf3f2e45c17","academy/offline.js":"291d019baca65282cbc16f05dec8b2bcb716ab436791bd1929ea85d027e36bf3","academy/physics-course.js":"9b996c72eb0165755091c6278c1e4cd2ffde25f2fb3b108afb480b93b17b3ffd","academy/plan.js":"62f2ebbbdafc4ae2e34f9310d415efd2f83f2912d872f7202c39ad37c73985f5","academy/review.js":"8a9f4d2a94ea0682e675bbefd0b2c18b9dacc4d928bf2dab9bb5dc79502416f5","academy/roots.js":"b68c5a6ff803ab91ba816ca94382733056df5a04e5e32372ffa79520f7450969","academy/ru-course.js":"8b0dcd61c5ae9b9107193ec9103c6b846fee3020ff4d311111cbf33b525d5d3d","academy/rubric.js":"77e50810e1db9f54520bdb74236fff3e8578943485a288ccb67679313f075d45","academy/rule-tags.js":"e7c2dda973dbcc6f9da334dbd48be257384269f099b2d7fce528e3dff528e456","academy/russian.js":"3518979f60490052849a759cb84112c91acfd3e210b8a11eedca86a605a4f624","academy/solver.js":"1b83abc73cdb05398488228599711addfde03b128f280fc8cfba5a378d7f3951","academy/style.css":"3d38f5e38d3531b5e3ce322aaf1c6a94ed06a0e5649a274c3a7cb8735daa4562","academy/sync.js":"94ae179e86261caa3eadc8a1cffb3d41a19fbaf0ab987568d857e9abc68eb146","academy/tutor.js":"1cf0d18486ac273c0724227c39ee8f052debfb62d1b20bf90f80c9a942748275","academy/ui.js":"8a7b2a967ecbabfd3e0daa579a08fa6281e52c352f5855f5558f211b1ab34e06","academy/units.js":"dc8523c49c43b1c85aa4021b1add550164487f303f2fc1a844485fb3949516ba","app.js":"9ebe22abfde39491e37942c222e15e50bcf187d759d0e070f29c54338991a9f5","bank100-reading.js":"bb16933e5779a83f3bcaa39e1de8d6804fc553cf84665dd451f288e44b7c1c73","bank100.css":"dd1e3b4fd72f46a1274e65664f0e6099ac342d485ca84031d499ecb06172e1e7","bank100.js":"8d15ae4704547e8e6605824e6111a838e73910712432e18c697aa79b89d99977","course.js":"dbd5aad0e970b568eca46cccc2de320ddaa75cf054c23442260ea1e3dc3a5bdd","data/solutions/1.js":"b5d8f2e6a757a0db41dc4c50bbf44685ae0654b43b8226691ea83ab1a4e43cdf","data/solutions/10.js":"c3d012f3ddcceb87a8b711808e71348f4b487364b3f6c2df801842cff0f22db5","data/solutions/11.js":"23d8d425c873133011ef5173a56600476de15b3fba8a192adc2904656bd82079","data/solutions/12.js":"ced279ccb8b15952a9357d4eb0ebb06d3454d365f2ec7784aa6635a9c2832913","data/solutions/13.js":"36eb50b69e53bb279fab95c6f96286da80b3f05bc7c63f307a608fe1b23b9b3f","data/solutions/14.js":"200d842e99ae1ec6746366f379a1da1cda74400113d7a7401c40c772ba889c15","data/solutions/15.js":"92ba33bb8ba167b0c500e8ba4f54208f05f7952a8a5e225a22b04f8ff554b9fc","data/solutions/16.js":"b6e3c483831df718273cf88469a018381c66be442fc2b6d1dd3b292ecb3d44a8","data/solutions/17.js":"a522963e4e5e31e947d5751c9d98897f297bf695e892f79d3f9759ff99d2cc3e","data/solutions/18.js":"5a4534c2f5eb68e33ed660368107b9e11c0d6c35eedf6ede827db8aa726111e2","data/solutions/19.js":"dae544931a406db66047d92cdd9a87b2a8000eda6807e91bc025407a58ac9c5a","data/solutions/2.js":"ff7b67b3b40fe06357de5a7b6bb1fa0b60e0bfac94bf53bab7ac892fa98b24fc","data/solutions/20.js":"8b33818a87e8e0f5ce3404720a057ba396901a59a60363b4f805c68a0bb72805","data/solutions/21.js":"b70e0941e6fa64df99fa24c232c5a3b689302bd31ea21ae8671098f309baa839","data/solutions/22.js":"21c59f24b7b8af249eb3b382e6bb63c638d51500a67b2669028899ff00c477a1","data/solutions/23.js":"df47fb3d4383742ed18ac230547b9eaa35071cf5d409d27c4e9f46f997ab97b9","data/solutions/24.js":"602514abf3dad59e3822554bf03903c57a1e236ac8ab081189413711df6af9a3","data/solutions/25.js":"41dd83d35bc008cdb3d44dd05ff47c4c30a6441fa763ad7cf7f5f29008f437e9","data/solutions/26.js":"d233c05bfa7964786300a508f33b427892b29a832392723a7daa966ac755873a","data/solutions/3.js":"bc97a891bf2ec2d0285b1aee728f1557b4e09bf9e178a60b092d18b80afff17c","data/solutions/4.js":"ad6c34b93f6159c256ad9023fac017d2f95204b7130bac2452a968a49914f06c","data/solutions/5.js":"d37c251ae7007768dee7f3e5f76790db62b8a5b1d8fcfafec6ca92c83a27b936","data/solutions/6.js":"2de7068f246bb16804f2afcc07c3031121fdfa2c416bb1b0fa3881ce5a3ed114","data/solutions/7.js":"679063005ce45fa524bea627b9b243d9b7a2bf0e8a9d53810479ed668dbb1eb0","data/solutions/8.js":"9ba707723fff543ea2591d0e4d55027f3719fdde0ee3be60723b651b6a44ccab","data/solutions/9.js":"21115e0e5daf0417755b2b1b92f0b2366549f1d09e44ea63d9f24ca52973368f","dictation10.js":"23e8aa0f8e0c4fe382da31a33cd1c7a22a70ffedf44db3b9de6e7bca5afea13a","extra-fipi.js":"8b98cbb60b8ced34724953273faa2955482ffb96e370da339c605fdffd7cf177","fipi.js":"157bd75aea59d4e7599eff45ecd5235ff9ecab4890ce79d47f863ea144c8073c","games.css":"9b2aaa815bba840aeff78ba0664f9010e1b2c504ca4d32913060681fda1671a7","games.js":"943dc805278b6155dd3fa015dbac2b29c5ec96982ae1110775c177381385c832","homework.js":"d55a4565b5422ece144046a017d2526342673a40263f3471cb59dd5ed6fbb6f1","index.html":"ff81c21ad5898d58e0fa89cf72f0750edf1ba9bf3db56d29845e4e676ae0bc4a","learning.js":"8b28f94410926fa06043bfbe89322fa7a8f9d5d56dc4a5efa470fca7f65bf6d9","lessons.js":"c6e46b62445e0918d58953f8bd901a177d3004f9255a4385a39afca9231d28ba","letters.js":"e0248aee6b306455451c866c43235ca86f005c6d36442efd6b4505135273d018","manrope.ttf":"3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6","math/app.js":"7566d08f79d68e6f1e2bfcafd8648d37b014253c79b82dbcb25cba5526171f1e","math/data/catalog.js":"cb4c1a60aa5480d5c7edaf1109b19126451038342c71477864460adf4ad448aa","math/data/figures.js":"ff410f096e51449b489968cc9ab98f919ca7888e74c638596ce4ecc70c5c295f","math/data/lessons.js":"1a6f11a3ce70817db1d179a235872c0adc6c722cacdbc2c447cad47583329a1b","math/data/solutions/1.js":"74e1a2f0f7280d3d093fd839a1c2a29606768ba6320947d4851d1085062b8bac","math/data/solutions/10.js":"ff123fc09aac6e3362eba30bee2484e3322b14205e5e0f593251b30f0f134636","math/data/solutions/11.js":"61c39ae7394e77b7bb66be7f462a23060cc5fbaea434a64e6e0d5e782bb1b3aa","math/data/solutions/12.js":"140bb843f7e312c7cfa308e69a40a7cd2318cfa54e5769bc49a1d9e551c3a70a","math/data/solutions/13.js":"fffb8a819c0f4a6f11dc50ca88739657c481ae293fdf88ccbc31e8ee48429850","math/data/solutions/14.js":"81fe138ed64cd55cda7060f5dc6fbd531b11adb1293964bb63c23ed527835b68","math/data/solutions/15.js":"82c7fe921c6a387b251453515208b52df5987f7edf4873d6f32bda164459c84a","math/data/solutions/16.js":"eb7f2b9fbca902e4933e2578f6b4fd0013946e61829f59ba5288220227dbe72b","math/data/solutions/17.js":"af7d1b73659c8ac2ccd68750df496683b9c4e8b12ba897e1ff672b74028f69ad","math/data/solutions/18.js":"b783b511e6d92e2b5f0eb148a3dd6203696825a33de728c34a39c489e004ee08","math/data/solutions/19.js":"9496f7b9a8f659a538916d5cfda57838ca170edb53a2f214c366faae77aa206c","math/data/solutions/2.js":"20182e76a86fff060155417a1a7c48e88b6c61e03b60e43f4e3255c6bccc9c39","math/data/solutions/3.js":"61c071116c8770867140998eb06a1558b2cdcae1f415e6b3095865c06f79122b","math/data/solutions/4.js":"7d20142ed26dc90132c5f262c372351df28d22b31acb434530bc9bf9bbb7088f","math/data/solutions/5.js":"d8ea8a9013b4386f0d0a927ade2ea6b21287728a1db267aa48a6faae648a79af","math/data/solutions/6.js":"077d14ab1b9980f329e47ad8aae2bdc80eafe1d295b5da296ce07058a191a324","math/data/solutions/7.js":"b0df6b5f9a263bf84aa6e43abe97784c5f3a0979a41f72778d0c850868b5005b","math/data/solutions/8.js":"9628ffa991cd6d9133f049e5eb7ec1f5178968819700a2a75c096fd74bfff60b","math/data/solutions/9.js":"ea847ea3484faf44e81555bd5c1936b06225424e66072f1fbcc18a24440a78e0","math/data/variants.js":"4b63672dc9e0d939db90e49ed40db85b78764a425ecba4866b3d29d5ae821bb7","math/index.html":"43231164db8848c4f930af52a60ee34268d7871eef088cab3fd94c7e1e013798","math/interactive.css":"702725a77a9aa4f6b27be6a82dab8332b5f65d2ecd2b3a4179694848779bc5fd","math/interactive.js":"98afaec1ccf4e04dddfbdc38c6d6e74a80a430f82a9c8b05d63df9b4c5ac8fcf","math/plan.js":"911cc5a9e37062e33ffc6f4c08fb2e1342260c645dea8185689c0f82bb29e7ce","math/style.css":"bfadbde8d55d585870a086e100d4caf167eee5ec271cfa95d3d72e5c887ec369","math/vendor/KaTeX_AMS-Regular.woff2":"0cdd387c9590a1a9f9794560022dbb59654a7d86f187aa0c81495ad42d3a7308","math/vendor/KaTeX_Caligraphic-Bold.woff2":"de7701e42cf1f4cf0b766c03fb27977207eee2f4fd5d76fa82188406da43ea4c","math/vendor/KaTeX_Caligraphic-Regular.woff2":"5d53e70ad607c2352162dec9e0923fb54ecdafaccbf604cd8dcf7d00facb989b","math/vendor/KaTeX_Fraktur-Bold.woff2":"74444efd593c005e3f4573b44524704c0af0a937fe911cca9e94068d0d140d3f","math/vendor/KaTeX_Fraktur-Regular.woff2":"51814d270d06ff0255dba0799994fa4d8c84d11f09951d47595f4abb1f3602dc","math/vendor/KaTeX_Main-Bold.woff2":"0f60d1b897938ec918c8ce073092411baf9438f6739465693ff18b0f9d20b021","math/vendor/KaTeX_Main-BoldItalic.woff2":"99cd42a3c072d918f2f44984a807cf7aa16e13545fd0875fc07c6c65f99e715b","math/vendor/KaTeX_Main-Italic.woff2":"97479ca6cce906abc961ecac96faa5f9ca2e61b8e7670d475826bcdee9a7c267","math/vendor/KaTeX_Main-Regular.woff2":"c2342cd8b869e01752a9321dc17213fc40d4d04c79688c1d43f2cf316abd7866","math/vendor/KaTeX_Math-BoldItalic.woff2":"dc47344dbb6cb5b655c8460d561f4df5f501b90c804ad3c6cec65fe322351ab1","math/vendor/KaTeX_Math-Italic.woff2":"7af58c5ec8f132a2ddde9027c6d7814decce4d3b822a11192a42a20e2e973264","math/vendor/KaTeX_SansSerif-Bold.woff2":"e99ae51144bf1232efcc1bfe5add36262c6866b0faab24fa75740e1b98577a62","math/vendor/KaTeX_SansSerif-Italic.woff2":"00b26ac825e2095056396e0553b8ac26d3f8ad158c3826e28b4c45b385c4714a","math/vendor/KaTeX_SansSerif-Regular.woff2":"68e8c73ef42afd3ccec58bf0fba302cce448938e7fc020a5e31f8a952eee1342","math/vendor/KaTeX_Script-Regular.woff2":"036d4e95149b69ff9bcc0cd55771efeb25ffa3947293e69acd78d5ac328c684b","math/vendor/KaTeX_Size1-Regular.woff2":"6b47c40166b6dbe21a5dfca7718413f2147fd2399be1ba605d8ad39cedf25dfe","math/vendor/KaTeX_Size2-Regular.woff2":"d04c54219f9eaec6d4d4fd42dfb28785975a4794d6b2fc71e566b9cd6db842dd","math/vendor/KaTeX_Size3-Regular.woff2":"73d591271b1604960cb10bb90fee021670af7297017e0e98480b332d11f51995","math/vendor/KaTeX_Size4-Regular.woff2":"a4af7d414440a1c1790825cfb700cf9cf43b0f2c4b04f0ebc523011ad9853ec0","math/vendor/KaTeX_Typewriter-Regular.woff2":"71d517d67827787cfabdf186914cc3358eda539e37931941f2b2fd4a21f68c0b","math/vendor/katex.min.js":"e8d885505949f3a5f4abdd5dd0d53696bd1371ad26ffbf4f310dcd77c8cdae89","math/vendor/math-fonts.css":"bb48d88b15d8eaaa54563cd225664a0db152db33d88f0c32233d450e8b45aad9","physics/data/catalog.js":"4339ee3ef477db4137a40ba2f3a3ed365bd099cf943aca6eaa0b8bba28773225","physics/data/figures.js":"f6e899052d34c8be98cfa28acd459fdc5569c2b66da12b78d7f1b74b0657ee22","physics/data/lessons.js":"fcd97fa1e5e6b0d3268d69a8926b8afa5986d975a820df0019e083ad77058a8f","physics/data/solutions/1.js":"745bc57fe7ee21118fcfdaff59e1d980033a0a6eb1cc948de75902ad541e23d3","physics/data/solutions/10.js":"30c7bc882dfc7351869dd1d01fb61dd4657bf4da550f798b180ee49f8320cc1c","physics/data/solutions/11.js":"15d6964dc6e5ad5674d2a5463f7330c08c8f8c0eb7a719bad956e61d33962d98","physics/data/solutions/12.js":"0e09273f3699baa396e0d004f8d9b7fdb1e335576833d0142f66dddbac865d32","physics/data/solutions/13.js":"dc12b8d889055d4ce2890a18eec5d730fa41ac29e6b6ff792143c48b78f08426","physics/data/solutions/14.js":"c784c26719d6692453b03249b9024f0de5f97e8091df0612ae7bd8da8fda19c1","physics/data/solutions/15.js":"0ba7458b9709f020cf1d48b619b26fabf06ffb0bbd85b0303b5dd2c6837dac50","physics/data/solutions/16.js":"d4ce128cdbb4a50dcb1601af2a0d37edc42c05b3b803966e0cb7fe39091e0747","physics/data/solutions/17.js":"fbe3336e07d7b94c7929a2d607db8b930791bb363142fac8f181b01337feaaad","physics/data/solutions/18.js":"721d40e23bd999526cd37120ff276356e939ada432fb522e58d4c3b9e09aa9af","physics/data/solutions/19.js":"2929421188860138a1d4b42d889e92b08800ef631596b8f897dca1c1282c1f9b","physics/data/solutions/2.js":"159cc602ffdd0009b90a9c139bb27c65acbe013ceb683cd25ea9316c1cdc7d80","physics/data/solutions/20.js":"6b06874267dc6f9c5a78228db1332e893f4651c4f8201683a438c231b2cb1fd9","physics/data/solutions/21.js":"cc242fb4391608202ea01026b13960def954252fe703f9f8c1286129689942a7","physics/data/solutions/22.js":"bcb58052695db8e1fedfd71246eaaed403b0b961c6efe9a99476d40f464c4871","physics/data/solutions/23.js":"521ef4c10a434bbd1e61da886f4235dba4e9a400a9511cf6c6ffeaad4165ab1b","physics/data/solutions/24.js":"13496410fad8956b71ed2368b59f1b4f18fd97f629aa5dc805cc621ae95ec613","physics/data/solutions/25.js":"ecb080885e54c326ba8e6d63e9a45ce5e9e4d028296d8a726c19ac271fa13337","physics/data/solutions/26.js":"8287247f7c786251eaa6df7d38c615db52a59ca2e4feef49dd9baa17f0d03ed4","physics/data/solutions/3.js":"544d9a562a65cd6961206ac9a459a76648e8cd82f554bbf9d8efc7013babdb5f","physics/data/solutions/4.js":"50aa80526022ea9a24a8c61a86e7cc11160fdbf1a745562ac1b29579f7b262d4","physics/data/solutions/5.js":"3db05b58bddefd073a2682f45cd395202ee54284acc23a6e62042e1f797eaf27","physics/data/solutions/6.js":"0affc73cdbae2f515b1668732fe75a14e9972149cd1b69e3a5703e41dcbe8cff","physics/data/solutions/7.js":"dd7d8362ea6ced2a1cfbaf5176fd0a4011dfb5b92769c2212fd29de9d8796732","physics/data/solutions/8.js":"f490ca2478940da6e9040233aef88aef2c74e5d09ed1aa0570e7491364784e9c","physics/data/solutions/9.js":"e2cf2529c3910a6f019816cb6e7016732a1ba2f8c9a35b26930fd58b77989cf5","physics/data/variants.js":"ff32e135fe432afb2b747a61223812c64a01b42cf48621b963372b130d722ce0","physics/formulas.js":"18cf09d9ada41786487f9254ffb16540f5a2a04e4f756c5de05951ba7ef944ef","physics/index.html":"46aa307f3ef28be667f24d5500281745c7f7d88879037ed0ae121a9217230767","physics/lab.css":"a39845bda72cb2d221b318c6037d39f86d068742edb7c75ed4ba59a9126129cd","physics/lab.js":"39d352098ec777aeed428fa6514ae31497c70a29c39534cc2acfcea173e310a4","physics/subject.js":"288e194946a829a1555ed540fddd9016d1b0f4714ace8cae19d6c8e00501ef1f","physics/topics.js":"aa99441756dc706ad6c3fc1ee17b3075785558a44475ee70482f3063a8a74bf3","practice.js":"2e2f5c14b5e5044924ae5350fcecd4f05384024ee3b09dc49688440a870d6137","progress.js":"dbd27cca4dd4417e3c70036961841ba5850765ec2b90bcd20f602bcb71bb1594","punctuation.js":"d6708f2366da9e5ca44ca239f557538bf07b40fd5a0d0dbcf376f6473c1a63b8","school.js":"e62526c2e4e9b39fc624860d88fb69d5a4506df378eff1d2d90a2a3f4a0de39a","search.js":"d7af16bd3bec6cdd031081877a6987d7cb8d06e8e14f6a940ffe1f07ca4613d1","study-tools.css":"97e13c7a6f236c0a9cf7592405372637d7d840cb11087d617a3668b5c2e990ee","study-tools.js":"e0ae002bbeb523eb66e6ac25e721dab4d0d06828a19fa168f4f40e4a14b0f32b","study-ui.js":"2a1f2ec1ef92ace45ad8df61f6f66be3c374d27c7e8d3dfc401f6acaa493ec78","style.css":"0fabfc666fefa448bb02b27509a71c96ef4b317d3fa23f625afbdf5851030ebc","subjects.css":"ee514cfaa75eac68bc5870469edd5bdd9eaaba120aba715dee6178e9e83b4682","theme.css":"5609d28fc9e3c191d171596e66d41d9cddc88be7a70c6e02fc07e5155e772eae","training.js":"6346cb105449283c68b5571024aa46739cec73f2351bb095ba4b3e09d43b6942","transfer.js":"9f5b1784d41aafdd5ac064c13013b9af548c12a52fe7c243d7075ceec2dfd6a7"};
const code=/\.(?:html|js|css|woff2|ttf)$/;
const fontSheet='math/vendor/math-fonts.css';
const checksum=async response=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
async function refreshSaved(cache){
 const saved=new Map(),pages=new Set();
 for(const key of await caches.keys())if(key.startsWith('slovo-v')&&key!==version){
  const old=await caches.open(key);
  for(const r of await old.keys()){
   if(!r.url.startsWith(base))continue;
   const name=r.url.slice(base.length);
   if(!code.test(name)||resources&&!Object.hasOwn(resources,name))continue;
   saved.set(name,old);
   if(name.endsWith('index.html'))pages.add(name)
  }
 }
 // The original Russian bank included its explanations. Preserve them on the first
 // upgrade of a saved subject without prefetching the entire bank for new installs.
 if(pages.has('index.html')&&saved.has('bank100.js')&&!saved.has('academy/rule-tags.js')){
  for(const file of Object.keys(resources||{}))if(/^data\/solutions\/\d+\.js$/.test(file)&&!saved.has(file))saved.set(file,null)
 }
 async function fresh(name){
  const href=url(name),expected=resources?.[name],old=await saved.get(name)?.match(href);
  if(old&&expected&&await checksum(old.clone())===expected)return old;
  const response=await fetch(href,{cache:'no-store',redirect:'error'});
  if(response.status!==200||expected&&await checksum(response.clone())!==expected)throw Error('Incomplete update');
  await cache.put(href,response.clone());
  return response
 }
 // Include newly added dependencies, but only for subjects already available on this device.
 for(const name of pages){
  const html=await (await fresh(name)).text();
  for(const match of html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css))(?:\?[^"']*)?["']/g)){
   const href=new URL(match[1],url(name)).href;
   if(!href.startsWith(base))continue;
   const file=href.slice(base.length);
   if(resources&&Object.hasOwn(resources,file)&&!saved.has(file))saved.set(file,null)
  }
 }
 // Older saved subjects had all fonts embedded in this stylesheet.
 const previousSheet=await saved.get(fontSheet)?.match(url(fontSheet));
 if(previousSheet&&(await previousSheet.text()).includes('data:font/woff2;base64,')){
  for(const file of Object.keys(resources||{}))if(/\.(woff2|ttf)$/.test(file)&&!saved.has(file))saved.set(file,null)
 }
 const queue=[...saved.keys()].filter(k=>!pages.has(k));
 const tasks=Array.from({length:4},async()=>{while(queue.length)await fresh(queue.shift())});
 if((await Promise.allSettled(tasks)).some(t=>t.status==='rejected'))throw Error('Incomplete update')
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 try{
  await cache.addAll(['logo.svg','app.webmanifest','academy/icon-192.png','academy/icon-512.png'].map(url));
  await refreshSaved(cache)
 }catch(err){await caches.delete(version);throw err}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Copy unchanged files and materials before handing control to open tabs.
 for(const key of await caches.keys())if(key.startsWith('slovo-v')&&key!==version){
  const old=await caches.open(key),next=await caches.open(version);
  for(const request of await old.keys()){
   const name=request.url.slice(base.length);
   if(resources&&code.test(name)&&!Object.hasOwn(resources,name))continue;
   if(!await next.match(request)){
    const value=await old.match(request);if(value)await next.put(request,value)
   }
  }
  await caches.delete(key)
 }
 await self.clients.claim()
})()));
const clean=request=>{
 const path=new URL(request.url);path.search='';if(path.pathname.endsWith('/'))path.pathname+='index.html';return path.href
};
self.addEventListener('message',e=>{
 if(e.data==='update')e.waitUntil(self.skipWaiting());
 if(e.data?.save)e.waitUntil((async()=>{
  const cache=await caches.open(version);let missing=0;
  const queue=e.data.save.filter(x=>typeof x==='string'&&x.startsWith(base)&&/\.(?:html|js|css|webmanifest|svg|ttf|woff2|webp|jpg|pdf|png)(\?|$)/.test(x)&&!x.includes('/api/'));
  const scheduled=new Set(queue.map(path=>clean({url:path})));
  await Promise.all(Array.from({length:4},async()=>{
   while(queue.length){
    const path=queue.shift();
    try{
     const r=await fetch(path,{cache:'no-cache'});if(!r.ok||r.redirected)throw Error();
     const key=clean(r);
     // An explicit offline save includes typefaces not yet used on this page.
     if(key===url(fontSheet)){
      const css=await r.clone().text();
      for(const match of css.matchAll(/url\(([^)]+\.(?:woff2|ttf))\)/g)){
       const font=new URL(match[1],key).href;
       if(font.startsWith(base)&&!scheduled.has(font)){scheduled.add(font);queue.push(font)}
      }
     }
     await cache.put(key,r)
    }catch{missing++}
   }
  }));
  e.ports[0].postMessage({missing})
 })())
});
self.addEventListener('fetch',e=>{
 const r=e.request,path=new URL(r.url);
 if(r.method!=='GET'||!r.url.startsWith(base)||path.pathname.includes('/api/')||(!path.pathname.endsWith('/')&&!/\.(html|js|css|webmanifest|svg|ttf|woff2|webp|jpg|pdf|png)$/.test(path.pathname)))return;
 e.respondWith((async()=>{
  const cache=await caches.open(version),key=clean(r);
  try{
   const response=await fetch(r,{cache:'no-cache'});
   if(response.status===200&&!response.redirected)await cache.put(key,response.clone()).catch(()=>{});
   return response
  }catch{
   const cached=await cache.match(key);
   if(!cached)return new Response('Нет связи. Открой этот раздел онлайн и сохрани его через «Синхронизация».',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
   const range=r.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/);
   if(range){
    const data=await cached.arrayBuffer(),start=+range[1],end=Math.min(data.byteLength-1,range[2]?+range[2]:data.byteLength-1);
    if(end<start)return new Response(null,{status:416});
    return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':cached.headers.get('Content-Type'),'Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength,'Content-Length':end-start+1}})
   }
   return cached
  }
 })())
});
