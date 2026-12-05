<?php

declare(strict_types=1);

// Registers the hook that loads the checkout script for the order button label.
// Copyright (c) 2026 die.internauten.ch GmbH
// License: MIT

if (!defined('_PS_VERSION_')) {
    exit;
}

function upgrade_module_3_2_0(Internautenb2boffer $module): bool
{
    return $module->registerHook('actionFrontControllerSetMedia');
}
