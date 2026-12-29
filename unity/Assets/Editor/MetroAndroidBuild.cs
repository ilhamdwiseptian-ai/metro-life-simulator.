#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace MetroLife.Editor
{
    public static class MetroAndroidBuild
    {
        public static void BuildAndroid()
        {
            MetroDemoSceneBuilder.Create();
            const string scenePath = "Assets/Scenes/MetroLifeDemo.unity";
            const string output = "builds/Android/MetroLifeSimulator.apk";
            Directory.CreateDirectory("builds/Android");

            EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android, BuildTarget.Android);
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.LandscapeLeft;
            PlayerSettings.allowedAutorotateToLandscapeLeft = true;
            PlayerSettings.allowedAutorotateToLandscapeRight = true;
            PlayerSettings.allowedAutorotateToPortrait = false;
            PlayerSettings.allowedAutorotateToPortraitUpsideDown = false;
            PlayerSettings.SetApplicationIdentifier(BuildTargetGroup.Android, "com.metrolife.simulator");
            PlayerSettings.productName = "Metro Life Simulator";
            PlayerSettings.companyName = "Metro Life Studio";
            PlayerSettings.Android.minSdkVersion = Android最低Sdk();
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;

            var options = new BuildPlayerOptions
            {
                scenes = new[] { scenePath },
                locationPathName = output,
                target = BuildTarget.Android,
                options = BuildOptions.None
            };

            BuildReport report = BuildPipeline.BuildPlayer(options);
            if (report.summary.result != BuildResult.Succeeded)
                throw new System.Exception("Android build failed: " + report.summary.result + " — " + report.summary.totalErrors + " errors");
            Debug.Log("APK generated at " + Path.GetFullPath(output));
        }

        private static AndroidSdkVersions Android最低Sdk()
        {
            return AndroidSdkVersions.AndroidApiLevel23;
        }
    }
}
#endif
